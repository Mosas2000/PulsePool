import { ethers } from "hardhat";

async function main() {
  console.log("Deploying PriceOracle...");
  const PriceOracle = await ethers.getContractFactory("PriceOracle");
  const oracle = await PriceOracle.deploy();
  await oracle.waitForDeployment();
  const oracleAddress = await oracle.getAddress();
  console.log("PriceOracle deployed to:", oracleAddress);

  console.log("Deploying MarketManager...");
  const MarketManager = await ethers.getContractFactory("MarketManager");
  const manager = await MarketManager.deploy(oracleAddress);
  await manager.waitForDeployment();
  const managerAddress = await manager.getAddress();
  console.log("MarketManager deployed to:", managerAddress);

  console.log("\nDeployment complete!");
  console.log("PriceOracle:", oracleAddress);
  console.log("MarketManager:", managerAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
