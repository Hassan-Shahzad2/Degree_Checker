// Simulated private-blockchain ledger for the BlockDegree demo.
// Nothing here talks to a real chain: every "transaction" is generated in the browser.

export type DegreeStatus = "valid" | "revoked";
export type VerifResult = "verified" | "revoked" | "fraud";
export type LogStatus = "success" | "warning" | "danger";

export interface University { id: string; name: string; address: string; verified: boolean; contact: string }
export interface Student { id: string; name: string; regNo: string; email: string; wallet: string; uniId: string; enrolled: string }
export interface Employer { id: string; name: string; email: string; verified: boolean; industry: string }
export interface Degree {
  id: string; studentId: string; uniId: string; program: string; year: number; cgpa: string;
  hash: string; status: DegreeStatus; txHash: string; timestamp: string; gasUsed: number; block: number;
}
export interface Verification {
  id: string; degreeId: string; empId: string; result: VerifResult; timestamp: string;
  txHash: string; responseTime: string; note?: string;
}
export interface AuditLog {
  id: string; action: string; actor: string; target: string; timestamp: string; status: LogStatus; txTime: string;
}
export interface Contract { name: string; address: string; purpose: string; lastTx: string; calls: number }

export interface Ledger {
  universities: University[];
  students: Student[];
  employers: Employer[];
  degrees: Degree[];
  verifications: Verification[];
  auditLogs: AuditLog[];
  contracts: Contract[];
  height: number;
}

export const seed: Ledger = {
  universities: [
    { id: "UNI001", name: "Iqra University", address: "0xA1B2C3D4E5F6A1B2C3D4E5F6A1B2C3D4", verified: true, contact: "registrar@iqra.edu.pk" },
    { id: "UNI002", name: "FAST-NUCES", address: "0xB2C3D4E5F6A1B2C3D4E5F6A1B2C3D4E5", verified: true, contact: "registrar@nu.edu.pk" },
  ],
  students: [
    { id: "STU001", name: "Muhammad Hassan Shahzad", regNo: "68597", email: "hassan.shahzad@student.iqra.edu.pk", wallet: "0x5TU001F67A2B3C4D5E6F7A8B9C0D1E2F3A4B5C6", uniId: "UNI001", enrolled: "2020" },
    { id: "STU002", name: "Sara Khan", regNo: "68412", email: "sara.khan@student.iqra.edu.pk", wallet: "0x5TU002B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7", uniId: "UNI001", enrolled: "2020" },
    { id: "STU003", name: "Omar Farooq", regNo: "19K-1023", email: "omar.farooq@student.nu.edu.pk", wallet: "0x5TU003C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8", uniId: "UNI002", enrolled: "2019" },
  ],
  employers: [
    { id: "EMP001", name: "TechCorp Ltd", email: "hr@techcorp.com", verified: true, industry: "Technology" },
    { id: "EMP002", name: "FinanceHub Inc", email: "hr@financehub.com", verified: true, industry: "Finance" },
  ],
  degrees: [
    { id: "DEG001", studentId: "STU001", uniId: "UNI001", program: "BSCS", year: 2024, cgpa: "3.85", hash: "0x9f2c4a1be07d53a8c61f0e94b2d7a3c58e16f04d9b7a2c3e5f81d6a0b4c9e7f12", status: "valid", txHash: "0x7a1c03e9b2f4d6a8", timestamp: "2024-06-01 10:00", gasUsed: 21000, block: 1041 },
    { id: "DEG002", studentId: "STU002", uniId: "UNI001", program: "BSEE", year: 2024, cgpa: "3.72", hash: "0x3b8e1d7f20a4c96e5d13b0f8a2c7e4d91f6a3b05c8e2d7f4a1b9c6e30d5f8a24", status: "valid", txHash: "0x2b4d6f8a0c1e3a5b", timestamp: "2024-06-02 11:30", gasUsed: 21000, block: 1047 },
    { id: "DEG003", studentId: "STU003", uniId: "UNI002", program: "BSME", year: 2023, cgpa: "3.60", hash: "0xc4d1e8a3f7b2096d5e1c8a4f3b7d2e9061c5a8f4b3e7d1a2c9f6b0e85d4a3c17", status: "valid", txHash: "0x3c5e7a9b1d2f4a6c", timestamp: "2023-12-15 09:15", gasUsed: 21000, block: 892 },
    { id: "DEG004", studentId: "STU001", uniId: "UNI001", program: "MSCS", year: 2024, cgpa: "3.91", hash: "0x5e2a9c7d1f4b8e30a6d2c5f9b1e7a4d83c0f6b2e9a5d1c7f4b8e3a0d6c2f9b51", status: "valid", txHash: "0x4d6f8b0c2e3a5c7d", timestamp: "2024-07-20 14:00", gasUsed: 21000, block: 1180 },
    { id: "DEG005", studentId: "STU002", uniId: "UNI002", program: "MBA", year: 2024, cgpa: "3.45", hash: "0xa7f3c1e9d5b20864f1a7c3e9d5b2086a4f1c7e3d9b5a2084c6f1e7a3d9c5b2e8", status: "revoked", txHash: "0x5e7a9c1d3f4b6d8e", timestamp: "2024-08-01 08:45", gasUsed: 21000, block: 1214 },
  ],
  verifications: [
    { id: "VER001", degreeId: "DEG001", empId: "EMP001", result: "verified", timestamp: "2024-09-01 10:00", txHash: "0xf1a2b3c4d5e6f708", responseTime: "1.1s" },
    { id: "VER002", degreeId: "DEG003", empId: "EMP002", result: "verified", timestamp: "2024-09-03 14:20", txHash: "0x02b3c4d5e6f7a819", responseTime: "0.9s" },
    { id: "VER003", degreeId: "DEG005", empId: "EMP001", result: "revoked", timestamp: "2024-09-05 09:10", txHash: "0x13c4d5e6f7a8b92a", responseTime: "1.3s" },
    { id: "VER004", degreeId: "FAKE999", empId: "EMP002", result: "fraud", timestamp: "2024-09-06 16:45", txHash: "0x24d5e6f7a8b9c03b", responseTime: "0.7s", note: "Hash mismatch — degree not found on chain" },
  ],
  auditLogs: [
    { id: "LOG001", action: "DEGREE_ISSUED", actor: "UNI001", target: "DEG001", timestamp: "2024-06-01 10:00", status: "success", txTime: "1.2s" },
    { id: "LOG002", action: "DEGREE_ISSUED", actor: "UNI001", target: "DEG002", timestamp: "2024-06-02 11:30", status: "success", txTime: "1.1s" },
    { id: "LOG003", action: "DEGREE_ISSUED", actor: "UNI002", target: "DEG003", timestamp: "2023-12-15 09:15", status: "success", txTime: "1.4s" },
    { id: "LOG004", action: "DEGREE_ISSUED", actor: "UNI001", target: "DEG004", timestamp: "2024-07-20 14:00", status: "success", txTime: "1.0s" },
    { id: "LOG005", action: "DEGREE_ISSUED", actor: "UNI002", target: "DEG005", timestamp: "2024-08-01 08:45", status: "success", txTime: "1.3s" },
    { id: "LOG006", action: "DEGREE_VERIFIED", actor: "EMP001", target: "DEG001", timestamp: "2024-09-01 10:00", status: "success", txTime: "1.1s" },
    { id: "LOG007", action: "DEGREE_VERIFIED", actor: "EMP002", target: "DEG003", timestamp: "2024-09-03 14:20", status: "success", txTime: "0.9s" },
    { id: "LOG008", action: "DEGREE_REVOKED", actor: "UNI002", target: "DEG005", timestamp: "2024-09-04 11:00", status: "success", txTime: "1.5s" },
    { id: "LOG009", action: "VERIFICATION_FAIL", actor: "EMP001", target: "DEG005", timestamp: "2024-09-05 09:10", status: "warning", txTime: "1.3s" },
    { id: "LOG010", action: "FRAUD_DETECTED", actor: "EMP002", target: "FAKE999", timestamp: "2024-09-06 16:45", status: "danger", txTime: "0.7s" },
    { id: "LOG011", action: "UNAUTHORIZED_ACCESS", actor: "UNKNOWN", target: "DEG002", timestamp: "2024-09-07 02:30", status: "danger", txTime: "N/A" },
  ],
  contracts: [
    { name: "DegreeContract", address: "0xDE6C0A71A1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6", purpose: "Degree issuance & immutable storage", lastTx: "2024-08-01", calls: 5 },
    { name: "VerifyContract", address: "0x5E21F7B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8", purpose: "Hash-based degree verification", lastTx: "2024-09-06", calls: 4 },
    { name: "AccessContract", address: "0xACCE55C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9", purpose: "Role-based access control (RBAC)", lastTx: "2024-06-01", calls: 12 },
  ],
  height: 1290,
};

export const PROGRAMS = ["BSCS", "BSSE", "BSAI", "BSCY", "BSEE", "BSME", "BBA", "MBA", "MSCS", "MSDS"];

export const ABI: Record<string, string> = {
  DegreeContract: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DegreeContract {
    struct Degree {
        string  id;
        address student;
        address university;
        string  program;
        bytes32 degreeHash;
        bool    revoked;
        uint256 issuedAt;
    }
    mapping(string => Degree) private degrees;

    event DegreeIssued(string id, address student, bytes32 hash);
    event DegreeRevoked(string id, address by);

    function issueDegree(...) public onlyUniversity { ... }
    function revokeDegree(string memory id) public onlyUniversity { ... }
    function getDegree(string memory id) public view returns (Degree memory) { ... }
}`,
  VerifyContract: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract VerifyContract {
    event DegreeVerified(string id, address employer, bool valid);
    event FraudDetected(string id, address employer);

    function verifyDegree(string memory degreeId, bytes32 submittedHash)
        public returns (bool)
    {
        Degree memory d = DegreeContract.getDegree(degreeId);
        if (d.degreeHash != submittedHash) {
            emit FraudDetected(degreeId, msg.sender);
            return false;
        }
        emit DegreeVerified(degreeId, msg.sender, !d.revoked);
        return !d.revoked;
    }
}`,
  AccessContract: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AccessContract {
    enum Role { NONE, STUDENT, EMPLOYER, UNIVERSITY, ADMIN }
    mapping(address => Role) public roles;

    modifier onlyAdmin() { require(roles[msg.sender] == Role.ADMIN, "Not admin"); _; }

    function grantRole(address account, Role role) public onlyAdmin { roles[account] = role; }
    function revokeRole(address account) public onlyAdmin { roles[account] = Role.NONE; }
}`,
};
