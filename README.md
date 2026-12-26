# VeriChain — Blockchain Certificate Verification System

A professional React + Solidity college project. The institution issues certificates by registering a cryptographic fingerprint on an EVM blockchain. The original file stays on the user's device; the contract stores the fingerprint and essential certificate metadata. Anyone with the certificate ID can read its on-chain status.

## Features
- Responsive admin dashboard and public verification interface
- MetaMask wallet connection
- Solidity smart contract with institution-only issuing and revocation
- Keccak-256 fingerprint calculated locally in the browser
- Certificate ID lookup and revoked/valid status
- Duplicate certificate ID protection
- No certificate file is uploaded to the blockchain

## Requirements
- Node.js 18 or newer
- MetaMask browser extension
- Internet connection for Google Fonts (the app still works without the font)

## Run locally

Open a terminal in this project folder:

```bash
npm install
```

### Terminal 1 — start local blockchain
```bash
npm run chain
```
Keep this terminal running. Hardhat prints test accounts and private keys. For a local college-project demo, import one of the displayed test accounts into MetaMask. Never use these test keys for real funds.

### MetaMask network
Add a network:
- Network name: Hardhat Local
- RPC URL: http://127.0.0.1:8545
- Chain ID: 31337
- Currency: ETH

Import the first Hardhat test account into MetaMask using its private key printed in Terminal 1. This account becomes the institution administrator when the contract is deployed.

### Terminal 2 — compile and deploy
```bash
npm run compile
npm run deploy:local
```
The deployment script writes the deployed contract address to `src/contract-address.json`.

### Start the website
```bash
npm run dev
```
Open the local URL shown by Vite, usually http://localhost:5173. Connect MetaMask and use Issue certificate. Confirm the transaction. Then open Verify certificate and search by the certificate ID.

## Important project notes
- The contract owner is the wallet that deploys it. Only that wallet can issue or revoke certificates.
- Verification reads from the same blockchain network where the contract was deployed.
- The UI calculates a Keccak-256 digest of the selected file. If you later add a file-based verification screen, hash the uploaded file again and compare it with the stored `documentHash` using `verifyDocument`.
- The current public verification flow uses the certificate ID. It displays the registered metadata and revocation status.
- The register number is collected in the UI but is not currently stored on-chain. This avoids publishing a student identifier publicly. If your institution requires it, consider storing a salted hash rather than the plain register number.
- The local Hardhat chain is for development/testing. For a real institutional deployment, use a supported public/test network first, then a permissioned or production network after security review. Update MetaMask network, deployment process, and contract address accordingly.
- This is a complete runnable project foundation, but it is not an audited production identity system. Before real student data or official certificates are used, add institutional identity controls, privacy/legal review, encrypted off-chain document storage, backup/recovery, monitoring, and a professional smart-contract security audit.

## Common errors
**Contract is not deployed yet** — Run `npm run compile` and `npm run deploy:local`; ensure the local Hardhat node is still running.

**Wrong network / call exception** — Select Hardhat Local (Chain ID 31337) in MetaMask. If the local node was restarted, deploy again because its chain state was reset.

**Only institution can perform this action** — Connect the same MetaMask account that deployed the contract.

**MetaMask not found** — Install/enable MetaMask in the browser and refresh the page.

## Folder structure
```
contracts/CertificateRegistry.sol  Smart contract
scripts/deploy.cjs                  Local deployment script
src/App.jsx                        React application
src/contract.js                    Wallet, contract and hashing helpers
src/style.css                      Professional responsive UI
```
