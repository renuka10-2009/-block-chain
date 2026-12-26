// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title CertificateRegistry
/// @notice Stores certificate fingerprints on-chain to make tampering detectable.
contract CertificateRegistry {
    address public immutable institution;
    struct Certificate {
        bytes32 documentHash;
        string studentName;
        string course;
        string certificateId;
        uint256 issuedAt;
        bool revoked;
    }
    mapping(bytes32 => Certificate) private certificates;
    mapping(string => bytes32) private idToHash;

    event CertificateIssued(bytes32 indexed documentHash, string indexed certificateId, string studentName, uint256 issuedAt);
    event CertificateRevoked(string indexed certificateId, uint256 revokedAt);

    modifier onlyInstitution() {
        require(msg.sender == institution, "Only institution can perform this action");
        _;
    }

    constructor() { institution = msg.sender; }

    function issueCertificate(
        bytes32 documentHash,
        string calldata studentName,
        string calldata course,
        string calldata certificateId
    ) external onlyInstitution {
        require(documentHash != bytes32(0), "Invalid document hash");
        require(bytes(studentName).length > 0, "Student name required");
        require(bytes(certificateId).length > 0, "Certificate ID required");
        require(idToHash[certificateId] == bytes32(0), "Certificate ID already exists");
        certificates[documentHash] = Certificate(documentHash, studentName, course, certificateId, block.timestamp, false);
        idToHash[certificateId] = documentHash;
        emit CertificateIssued(documentHash, certificateId, studentName, block.timestamp);
    }

    function verifyById(string calldata certificateId) external view returns (
        bool exists, bytes32 documentHash, string memory studentName, string memory course,
        uint256 issuedAt, bool revoked
    ) {
        documentHash = idToHash[certificateId];
        if (documentHash == bytes32(0)) return (false, bytes32(0), "", "", 0, false);
        Certificate storage c = certificates[documentHash];
        return (true, c.documentHash, c.studentName, c.course, c.issuedAt, c.revoked);
    }

    function verifyDocument(bytes32 documentHash) external view returns (
        bool exists, string memory certificateId, string memory studentName, string memory course,
        uint256 issuedAt, bool revoked
    ) {
        Certificate storage c = certificates[documentHash];
        if (c.issuedAt == 0) return (false, "", "", "", 0, false);
        return (true, c.certificateId, c.studentName, c.course, c.issuedAt, c.revoked);
    }

    function revokeCertificate(string calldata certificateId) external onlyInstitution {
        bytes32 hash = idToHash[certificateId];
        require(hash != bytes32(0), "Certificate not found");
        require(!certificates[hash].revoked, "Already revoked");
        certificates[hash].revoked = true;
        emit CertificateRevoked(certificateId, block.timestamp);
    }
}