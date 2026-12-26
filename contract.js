import { ethers } from "ethers";
import artifact from "../artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json";
import config from "./contract-address.json";

export async function connectWallet() {
  if (!window.ethereum) throw new Error("MetaMask is required. Please install the MetaMask browser extension.");
  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return { provider, signer, address: await signer.getAddress() };
}
export async function getRegistry(signerOrProvider) {
  if (!config.address) throw new Error("Contract is not deployed yet. Follow the setup guide in README.");
  return new ethers.Contract(config.address, artifact.abi, signerOrProvider);
}
export async function hashFile(file) {
  const bytes = await file.arrayBuffer();
  return ethers.keccak256(new Uint8Array(bytes));
}