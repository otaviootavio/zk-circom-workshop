import { ethers } from "hardhat";
import { zkit } from "hardhat";

async function main() {
  const verifierAddress = process.env.VERIFIER_ADDRESS;
  if (!verifierAddress) {
    throw new Error("Missing VERIFIER_ADDRESS env var. Export it before running the script.");
  }

  // Attach to the deployed verifier contract
  const verifier = await ethers.getContractAt("MultiplierGroth16Verifier", verifierAddress);

  // Instantiate the circuit through zkit and generate a Groth16 proof
  const circuit = await zkit.getCircuit("Multiplier", "groth16");
  const proof = await circuit.generateProof({ in1: "11", in2: "9" });

  // Prepare calldata for the verifier contract
  const calldata = await circuit.generateCalldata(proof);
  const toBigInt = (value: string) => BigInt(value);

  const a = calldata.proofPoints.a.map(toBigInt) as [bigint, bigint];
  const b = calldata.proofPoints.b.map((row) => row.map(toBigInt)) as [
    [bigint, bigint],
    [bigint, bigint],
  ];
  const c = calldata.proofPoints.c.map(toBigInt) as [bigint, bigint];
  const publicSignals = calldata.publicSignals.map(toBigInt);

  const isValid = await verifier.verifyProof(a, b, c, publicSignals);
  console.log("Verifier returned:", isValid);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

