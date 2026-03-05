import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Deploy Verifier
  console.log("\nDeploying AgeCheckLvl1Groth16Verifier...");
  const Verifier = await ethers.getContractFactory("AgeCheckLvl1Groth16Verifier");
  const verifier = await Verifier.deploy();
  await verifier.waitForDeployment();
  const verifierAddress = await verifier.getAddress();
  console.log("AgeCheckLvl1Groth16Verifier deployed to:", verifierAddress);

  // Deploy Counter
  console.log("\nDeploying CounterLvl1...");
  const Counter = await ethers.getContractFactory("CounterLvl1");
  const counter = await Counter.deploy(verifierAddress);
  await counter.waitForDeployment();
  const counterAddress = await counter.getAddress();
  console.log("CounterLvl1 deployed to:", counterAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("Verifier address:", verifierAddress);
  console.log("Counter address:", counterAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

