use shade_attestation::verify_codehash;

const TCB_INFO_PHALA: &str = include_str!("../assets/tcb_info_phala.json");
const QUOTE_HEX: &str = include_str!("../assets/quote_phala.hex");
const COLLATERAL_JSON: &str = include_str!("../assets/collateral_phala.json");

#[test]
fn test_verify_codehash_success() {
    // Use a timestamp within the validity window of the collateral
    // tcb_info issueDate: 2026-01-05T15:00:35Z, nextUpdate: 2026-02-04T15:00:35Z
    let timestamp = 1767625235; // 2026-01-05T15:00:35Z

    // Strip any trailing whitespace/newlines from the hex string
    let quote_hex = QUOTE_HEX.trim();

    let result = verify_codehash(quote_hex, COLLATERAL_JSON, TCB_INFO_PHALA, timestamp);

    // Print the error if it fails for debugging
    if let Err(ref e) = result {
        eprintln!("Verification error: {:?}", e);
    }

    assert!(result.is_ok(), "verify_codehash should succeed");
}

#[test]
fn test_verify_codehash_invalid_quote() {
    let timestamp = 1767625235;
    let invalid_quote = "deadbeef";

    let result = verify_codehash(invalid_quote, COLLATERAL_JSON, TCB_INFO_PHALA, timestamp);

    assert!(result.is_err(), "Should fail with invalid quote");
}

#[test]
fn test_verify_codehash_invalid_collateral_json() {
    let timestamp = 1767625235;
    let invalid_collateral = "{ invalid json }";
    let quote_hex = QUOTE_HEX.trim();

    let result = verify_codehash(quote_hex, invalid_collateral, TCB_INFO_PHALA, timestamp);

    assert!(result.is_err(), "Should fail with invalid collateral JSON");
}

#[test]
fn test_verify_codehash_invalid_tcb_info_json() {
    let timestamp = 1767625235;
    let invalid_tcb_info = "{ invalid json }";
    let quote_hex = QUOTE_HEX.trim();

    let result = verify_codehash(quote_hex, COLLATERAL_JSON, invalid_tcb_info, timestamp);

    assert!(result.is_err(), "Should fail with invalid tcb_info JSON");
}
