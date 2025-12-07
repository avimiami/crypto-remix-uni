import { ethers } from "hardhat";

async function main() {
  console.log("Deploying Crypto Education University contracts...");

  // Deploy EduCoin
  const EduCoin = await ethers.getContractFactory("EduCoin");
  const eduCoin = await EduCoin.deploy();
  await eduCoin.waitForDeployment();
  console.log(`EduCoin deployed to: ${await eduCoin.getAddress()}`);

  // Deploy Faucet
  const EduFaucet = await ethers.getContractFactory("EduFaucet");
  const eduFaucet = await EduFaucet.deploy(await eduCoin.getAddress());
  await eduFaucet.waitForDeployment();
  console.log(`EduFaucet deployed to: ${await eduFaucet.getAddress()}`);

  // Deploy LiquidityPool
  const LiquidityPool = await ethers.getContractFactory("LiquidityPool");
  const liquidityPool = await LiquidityPool.deploy(await eduCoin.getAddress());
  await liquidityPool.waitForDeployment();
  console.log(`LiquidityPool deployed to: ${await liquidityPool.getAddress()}`);

  // Deploy CourseAccess
  const CourseAccess = await ethers.getContractFactory("CourseAccess");
  const courseAccess = await CourseAccess.deploy(await eduCoin.getAddress());
  await courseAccess.waitForDeployment();
  console.log(`CourseAccess deployed to: ${await courseAccess.getAddress()}`);

  // Configure EduCoin with the faucet and liquidity pool addresses
  await eduCoin.setFaucetContract(await eduFaucet.getAddress());
  console.log("Set faucet contract in EduCoin");
  
  await eduCoin.setLiquidityPool(await liquidityPool.getAddress());
  console.log("Set liquidity pool in EduCoin");

  // Transfer initial tokens to the faucet (30% of total supply)
  const faucetAllocation = await eduCoin.FAUCET_ALLOCATION();
  await eduCoin.transferToFaucet(faucetAllocation);
  console.log(`Transferred ${ethers.formatEther(faucetAllocation)} EDU-COIN to faucet`);

  console.log("Deployment completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
