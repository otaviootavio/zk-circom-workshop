import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying MultiplierGroth16Verifier with account:", deployer.address);

  const Verifier = await ethers.getContractFactory("MultiplierGroth16Verifier");
  const verifier = await Verifier.deploy();
  await verifier.waitForDeployment();

  console.log("MultiplierGroth16Verifier deployed to:", verifier.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

