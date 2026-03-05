import { ethers } from "hardhat";
import hre from "hardhat";

function serializeBigIntJson(obj: any): string {
  return JSON.stringify(obj, (_, value) =>
    typeof value === "bigint" ? value.toString() : value
  );
}

function printFormattedJson(obj: any, label?: string): void {
  const formatted = JSON.stringify(
    obj,
    (_, value) => (typeof value === "bigint" ? value.toString() : value),
    2
  );
  if (label) {
    console.log(`${label}:`, formatted);
  } else {
    console.log(formatted);
  }
}

async function main() {
  const counterAddress = process.env.COUNTER_ADDRESS;
  if (!counterAddress) {
    throw new Error(
      "Missing COUNTER_ADDRESS env var. Export it before running the script."
    );
  }

  const age = process.env.AGE;
  if (!age) {
    throw new Error(
      "Missing AGE env var. Export it before running the script."
    );
  }

  const minAge = process.env.MIN_AGE;
  if (!minAge) {
    throw new Error(
      "Missing MIN_AGE env var. Export it before running the script."
    );
  }

  console.log(`\n=== Count Up Operation ===`);
  console.log(`Counter address: ${counterAddress}`);
  console.log(`Age: ${age}, Min Age: ${minAge}`);

  // Attach to the deployed counter contract
  const counter = await ethers.getContractAt("CounterLvl1", counterAddress);

  // Get current count
  const currentCount = await counter.count();
  console.log(`Current count: ${currentCount}`);

  // Instantiate the circuit through zkit and generate a Groth16 proof
  const circuit = await hre.zkit.getCircuit("AgeCheckLvl1");
  console.log("\nGenerating proof...");
  const proof = await circuit.generateProof({ age, minAge });
  printFormattedJson(proof, "Proof");

  // Prepare calldata for the counter contract
  const calldata = await circuit.generateCalldata(proof);
  printFormattedJson(calldata.proofPoints, "Calldata proof points");
  printFormattedJson(calldata.publicSignals, "Calldata public signals");

  const toBigInt = (value: string) => BigInt(value);

  const a = calldata.proofPoints.a.map(toBigInt) as [bigint, bigint];
  const b = calldata.proofPoints.b.map((row: string[]) =>
    row.map(toBigInt)
  ) as [[bigint, bigint], [bigint, bigint]];
  const c = calldata.proofPoints.c.map(toBigInt) as [bigint, bigint];
  const publicSignals = calldata.publicSignals.map(toBigInt) as [bigint];

  console.log("Calling increase() function...");
  const tx = await counter.increase(a, b, c, publicSignals);
  console.log(`Transaction hash: ${tx.hash}`);

  await tx.wait();
  console.log("Transaction confirmed!");

  // Get updated count
  const newCount = await counter.count();
  console.log(`New count: ${newCount}`);
  console.log("\n✅ Count increased successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
