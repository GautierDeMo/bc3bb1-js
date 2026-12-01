#!/usr/bin/env bash
# Black-box tests of the vehicle management API (curl against the real HTTP API).
#
# Usage:
#   TEST_PASSWORD=<demo account password> backend/tests/vehicles.api.test.sh
#
# Variables:
#   API_URL        API base URL (default: http://localhost:5001)
#   TEST_USERNAME  login of the demo account (default: admin)
#   TEST_PASSWORD  password of the demo account (required, never stored in this file)
#   DB_CONTAINER   Docker container of the local database (default: bc3bb1_js_db)
#
# Requires: bash, curl, node (JSON parsing), docker (database checks).
# Refuses to run against a non-local API: the tests create and delete data.

set -u

API_URL="${API_URL:-http://localhost:5001}"
TEST_USERNAME="${TEST_USERNAME:-admin}"
DB_CONTAINER="${DB_CONTAINER:-bc3bb1_js_db}"
TEST_PREFIX="TST"
TEST_CLIENT_NAME="TestClientApi"

# ---------- Safety: local API only ----------
API_HOST="$(printf '%s' "$API_URL" | sed -E 's#^[a-z]+://([^/:]+).*#\1#')"
case "$API_HOST" in
  localhost|127.0.0.1) ;;
  *)
    echo "Refusing to run against a non-local API ($API_HOST): these tests write to the database." >&2
    exit 2
    ;;
esac
if [ -z "${TEST_PASSWORD:-}" ]; then
  echo "TEST_PASSWORD is not set (password of the demo account)." >&2
  exit 2
fi

# ---------- Output helpers ----------
if [ -t 1 ]; then
  GREEN=$'\033[32m'; RED=$'\033[31m'; BOLD=$'\033[1m'; RESET=$'\033[0m'
else
  GREEN=''; RED=''; BOLD=''; RESET=''
fi

PASSED=0
FAILED=0
FAILED_NAMES=()

section() {
  printf '\n%s━━━━━━━━━━━━━━━━━━ %s ━━━━━━━━━━━━━━━━━━%s\n' "$BOLD" "$1" "$RESET"
}

report() {
  local name="$1" ok="$2" detail="${3:-}"
  local dots
  dots="$(printf '%*s' $((52 - ${#name})) '' | tr ' ' '.')"
  if [ "$ok" = "1" ]; then
    printf '  %s %s %s✅ PASS%s\n' "$name" "$dots" "$GREEN" "$RESET"
    PASSED=$((PASSED + 1))
  else
    printf '  %s %s %s❌ FAIL%s  %s\n' "$name" "$dots" "$RED" "$RESET" "$detail"
    FAILED=$((FAILED + 1))
    FAILED_NAMES+=("$name")
  fi
}

# ---------- HTTP helpers ----------
COOKIE_JAR="$(mktemp)"
BODY_FILE="$(mktemp)"
STATUS=""
BODY=""

# request METHOD PATH [JSON_BODY] [CONTENT_TYPE] [--no-cookie]
request() {
  local method="$1" path="$2" data="${3:-}" content_type="${4:-application/json}" cookie_mode="${5:-}"
  local args=(-s -o "$BODY_FILE" -w '%{http_code}' -X "$method")
  if [ "$cookie_mode" != "--no-cookie" ]; then
    args+=(-b "$COOKIE_JAR" -c "$COOKIE_JAR")
  fi
  if [ -n "$data" ]; then
    args+=(-H "Content-Type: $content_type" --data "$data")
  fi
  STATUS="$(curl "${args[@]}" "$API_URL$path")"
  BODY="$(cat "$BODY_FILE")"
}

# json_get <json> <dotted path>  →  prints the value ("null" when null or missing)
json_get() {
  node -e '
    const data = JSON.parse(process.argv[1]);
    const value = process.argv[2].split(".").reduce((o, k) => (o == null ? undefined : o[k]), data);
    console.log(value === undefined || value === null ? "null" : typeof value === "object" ? JSON.stringify(value) : String(value));
  ' "$1" "$2" 2>/dev/null || echo "null"
}

# list_has_plate <plate>  →  0 when the vehicle list contains this plate
list_has_plate() {
  request GET /api/vehicles
  node -e '
    const list = JSON.parse(process.argv[1]).vehicles || [];
    process.exit(list.some((v) => v.immatriculation === process.argv[2]) ? 0 : 1);
  ' "$BODY" "$1" 2>/dev/null
}

expect_status() {
  local name="$1" expected="$2"
  if [ "$STATUS" = "$expected" ]; then report "$name" 1; else report "$name" 0 "expected $expected, got $STATUS"; fi
}

expect_equal() {
  local name="$1" expected="$2" actual="$3"
  if [ "$expected" = "$actual" ]; then report "$name" 1; else report "$name" 0 "expected '$expected', got '$actual'"; fi
}

# ---------- Database helper (real database access through the container) ----------
db_query() {
  docker exec "$DB_CONTAINER" sh -c 'mysql --default-character-set=utf8mb4 -N -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "$1" 2>&1 | grep -v "Using a password"' _ "$1"
}

# ---------- Cleanup, even after a failure ----------
cleanup() {
  db_query "DELETE FROM vehicules WHERE immatriculation LIKE '${TEST_PREFIX}-%'; DELETE FROM clients WHERE nom = '${TEST_CLIENT_NAME}';" >/dev/null
  rm -f "$COOKIE_JAR" "$BODY_FILE"
}
trap cleanup EXIT

SUFFIX="$((RANDOM % 900 + 100))"
PLATE="${TEST_PREFIX}-${SUFFIX}-A"
PLATE_LOWER="$(printf '%s' "$PLATE" | tr 'A-Z' 'a-z')"
PLATE_EDITED="${TEST_PREFIX}-${SUFFIX}-B"
PLATE_MINIMAL="${TEST_PREFIX}-${SUFFIX}-C"
PLATE_PAYLOAD="${TEST_PREFIX}-${SUFFIX}-D"
NEXT_YEAR_PLUS_TWO="$(( $(date +%Y) + 2 ))"

echo "${BOLD}Vehicle API tests against $API_URL${RESET}"

# =====================================================================
section "🔒 Access without session (C3)"
request GET /api/vehicles "" "" --no-cookie
expect_status "List vehicles without session (expect 401)" 401
request GET /api/clients "" "" --no-cookie
expect_status "List clients without session (expect 401)" 401
request POST /api/vehicles "{\"immatriculation\":\"$PLATE\",\"marque\":\"X\",\"modele\":\"Y\"}" application/json --no-cookie
expect_status "Create without session (expect 401)" 401
request PUT /api/vehicles/1 "{\"immatriculation\":\"$PLATE\",\"marque\":\"X\",\"modele\":\"Y\"}" application/json --no-cookie
expect_status "Edit without session (expect 401)" 401
request DELETE /api/vehicles/1 "" "" --no-cookie
expect_status "Delete without session (expect 401)" 401

request POST /api/login "{\"username\":\"$TEST_USERNAME\",\"password\":\"wrong-password\"}"
expect_status "Login with a wrong password (expect 401)" 401
request POST /api/login "{\"username\":\"$TEST_USERNAME\",\"password\":\"$TEST_PASSWORD\"}"
expect_status "Login with the demo account (expect 200)" 200

# =====================================================================
section "📋 List (F1-F6)"
request GET /api/vehicles
expect_status "List vehicles (expect 200)" 200
FIRST_FIELDS="$(node -e '
  const v = (JSON.parse(process.argv[1]).vehicles || [])[0] || {};
  console.log(["immatriculation", "marque", "modele", "annee", "client"].every((k) => k in v) ? "ok" : "missing");
' "$BODY" 2>/dev/null)"
expect_equal "Each vehicle has plate, make, model, year, client" "ok" "$FIRST_FIELDS"
WITHOUT_CLIENT="$(node -e '
  console.log((JSON.parse(process.argv[1]).vehicles || []).some((v) => v.client === null) ? "yes" : "no");
' "$BODY" 2>/dev/null)"
expect_equal "A vehicle without client is listed (client null)" "yes" "$WITHOUT_CLIENT"
request GET /api/clients
expect_status "List clients for the form (expect 200)" 200
CLIENT_ID="$(json_get "$BODY" "clients.0.id")"

# =====================================================================
section "➕ Create (F7, F8)"
request POST /api/vehicles "{\"immatriculation\":\" $PLATE_LOWER \",\"marque\":\"Renault\",\"modele\":\"Megane\",\"annee\":\"2020\",\"client_id\":\"$CLIENT_ID\",\"id\":999999}"
expect_status "Create a full vehicle (expect 201)" 201
VEHICLE_ID="$(json_get "$BODY" "vehicle.id")"
expect_equal "Plate trimmed and stored in uppercase" "$PLATE" "$(json_get "$BODY" "vehicle.immatriculation")"
expect_equal "Year converted to a number" "2020" "$(json_get "$BODY" "vehicle.annee")"
expect_equal "Client linked at creation" "$CLIENT_ID" "$(json_get "$BODY" "vehicle.client.id")"
if [ "$VEHICLE_ID" != "999999" ]; then report "Unexpected field id ignored" 1; else report "Unexpected field id ignored" 0 "id 999999 was accepted"; fi
if list_has_plate "$PLATE"; then report "New vehicle appears in the list" 1; else report "New vehicle appears in the list" 0 "plate not found"; fi

request POST /api/vehicles "{\"immatriculation\":\"$PLATE_MINIMAL\",\"marque\":\"Fiat\",\"modele\":\"Panda\"}"
expect_status "Create without optional fields (expect 201)" 201
expect_equal "Year empty when not given" "null" "$(json_get "$BODY" "vehicle.annee")"
expect_equal "Client empty when not given" "null" "$(json_get "$BODY" "vehicle.client")"

request POST /api/vehicles "{\"immatriculation\":\"$PLATE_LOWER\",\"marque\":\"X\",\"modele\":\"Y\"}"
expect_status "Duplicate plate, other case (expect 409)" 409
request POST /api/vehicles '{"immatriculation":"","marque":"","modele":""}'
expect_status "Empty required fields (expect 400)" 400
request POST /api/vehicles "{\"immatriculation\":\"${TEST_PREFIX}-${SUFFIX}-E\",\"marque\":\"X\",\"modele\":\"Y\",\"annee\":1800}"
expect_status "Year before 1886 (expect 400)" 400
request POST /api/vehicles "{\"immatriculation\":\"${TEST_PREFIX}-${SUFFIX}-E\",\"marque\":\"X\",\"modele\":\"Y\",\"annee\":$NEXT_YEAR_PLUS_TWO}"
expect_status "Year after next year (expect 400)" 400
request POST /api/vehicles "{\"immatriculation\":\"${TEST_PREFIX}-${SUFFIX}-E\",\"marque\":\"X\",\"modele\":\"Y\",\"client_id\":999999}"
expect_status "Unknown client (expect 400)" 400
request POST /api/vehicles "immatriculation=${TEST_PREFIX}-${SUFFIX}-E&marque=X&modele=Y" application/x-www-form-urlencoded
expect_status "Form body instead of JSON (expect 415)" 415

# =====================================================================
section "✏️  Edit (F9-F13)"
request PUT "/api/vehicles/$VEHICLE_ID" "{\"immatriculation\":\"$PLATE_EDITED\",\"marque\":\"Renault\",\"modele\":\"Megane\",\"annee\":2021,\"client_id\":null}"
expect_status "Edit plate and year, unlink client (expect 200)" 200
expect_equal "New plate returned" "$PLATE_EDITED" "$(json_get "$BODY" "vehicle.immatriculation")"
expect_equal "Client unlinked" "null" "$(json_get "$BODY" "vehicle.client")"
if list_has_plate "$PLATE_EDITED" && ! list_has_plate "$PLATE"; then report "Edit reflected in the list" 1; else report "Edit reflected in the list" 0 "list not updated"; fi

request PUT "/api/vehicles/$VEHICLE_ID" "{\"immatriculation\":\"$PLATE_EDITED\",\"marque\":\"Renault\",\"modele\":\"Megane\",\"annee\":2021,\"client_id\":$CLIENT_ID}"
expect_status "Link the vehicle to a client (expect 200)" 200
expect_equal "Client linked" "$CLIENT_ID" "$(json_get "$BODY" "vehicle.client.id")"

request PUT "/api/vehicles/$VEHICLE_ID" "{\"immatriculation\":\"$PLATE_MINIMAL\",\"marque\":\"X\",\"modele\":\"Y\"}"
expect_status "Edit to an existing plate (expect 409)" 409
request PUT "/api/vehicles/$VEHICLE_ID" '{"immatriculation":"","marque":"X","modele":"Y"}'
expect_status "Edit with invalid data (expect 400)" 400
request PUT /api/vehicles/99999999 "{\"immatriculation\":\"${TEST_PREFIX}-${SUFFIX}-E\",\"marque\":\"X\",\"modele\":\"Y\"}"
expect_status "Edit an unknown vehicle (expect 404)" 404
request PUT /api/vehicles/abc "{\"immatriculation\":\"${TEST_PREFIX}-${SUFFIX}-E\",\"marque\":\"X\",\"modele\":\"Y\"}"
expect_status "Edit with an invalid id (expect 400)" 400

# =====================================================================
section "🗑️  Delete (F14, F16)"
request DELETE "/api/vehicles/$VEHICLE_ID"
expect_status "Delete a vehicle (expect 200)" 200
if list_has_plate "$PLATE_EDITED"; then report "Deleted vehicle gone from the list" 0 "still listed"; else report "Deleted vehicle gone from the list" 1; fi
request DELETE "/api/vehicles/$VEHICLE_ID"
expect_status "Delete it again (expect 404)" 404
request DELETE /api/vehicles/abc
expect_status "Delete with an invalid id (expect 400)" 400

# =====================================================================
section "🗄️  Database constraints (C1, C2)"
CHECK_RESULT="$(db_query "INSERT INTO vehicules (immatriculation, marque, modele, annee) VALUES ('${TEST_PREFIX}-${SUFFIX}-F', 'X', 'Y', 1800);")"
case "$CHECK_RESULT" in
  *3819*|*chk_vehicules_annee*) report "CHECK on year refuses 1800 in the database" 1 ;;
  *) report "CHECK on year refuses 1800 in the database" 0 "$CHECK_RESULT" ;;
esac

db_query "INSERT INTO clients (nom, prenom) VALUES ('${TEST_CLIENT_NAME}', 'Temp');" >/dev/null
TEMP_CLIENT_ID="$(db_query "SELECT id FROM clients WHERE nom = '${TEST_CLIENT_NAME}' ORDER BY id DESC LIMIT 1;" | tr -d '[:space:]')"
request POST /api/vehicles "{\"immatriculation\":\"${TEST_PREFIX}-${SUFFIX}-G\",\"marque\":\"X\",\"modele\":\"Y\",\"client_id\":$TEMP_CLIENT_ID}"
LINKED_ID="$(json_get "$BODY" "vehicle.id")"
db_query "DELETE FROM clients WHERE id = ${TEMP_CLIENT_ID};" >/dev/null
AFTER_DELETE="$(db_query "SELECT IFNULL(client_id, 'NULL') FROM vehicules WHERE id = ${LINKED_ID};" | tr -d '[:space:]')"
expect_equal "Client deleted, vehicle kept (ON DELETE SET NULL)" "NULL" "$AFTER_DELETE"

# =====================================================================
section "🛡️  Security"
SQL_PAYLOAD="x'); DROP TABLE vehicules; --"
XSS_PAYLOAD='<script>alert(1)</script>'
JSON_BODY="$(node -e 'console.log(JSON.stringify({ immatriculation: process.argv[1], marque: process.argv[2], modele: process.argv[3] }))' "$PLATE_PAYLOAD" "$SQL_PAYLOAD" "$XSS_PAYLOAD")"
request POST /api/vehicles "$JSON_BODY"
expect_status "Create with SQL and XSS payloads (expect 201)" 201
expect_equal "SQL payload stored as plain text" "$SQL_PAYLOAD" "$(json_get "$BODY" "vehicle.marque")"
expect_equal "XSS payload returned as plain text" "$XSS_PAYLOAD" "$(json_get "$BODY" "vehicle.modele")"
TABLE_ROWS="$(db_query "SELECT COUNT(*) > 0 FROM vehicules;" | tr -d '[:space:]')"
expect_equal "Table vehicules still exists" "1" "$TABLE_ROWS"

# =====================================================================
echo
if [ "$FAILED" -eq 0 ]; then
  printf '%s🎉 %d/%d passed%s\n' "$GREEN" "$PASSED" "$PASSED" "$RESET"
  exit 0
fi
printf '%s💥 %d failed%s (%d passed)\n' "$RED" "$FAILED" "$RESET" "$PASSED"
for name in "${FAILED_NAMES[@]}"; do printf '   - %s\n' "$name"; done
exit 1
