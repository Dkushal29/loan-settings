const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy Tokens
  const MockToken = await hre.ethers.getContractFactory("MockToken");
  const wbtc = await MockToken.deploy("Wrapped Bitcoin", "WBTC");
  const usdc = await MockToken.deploy("USD Coin", "USDC");

  await wbtc.waitForDeployment();
  await usdc.waitForDeployment();

  const wbtcAddress = await wbtc.getAddress();
  const usdcAddress = await usdc.getAddress();
  console.log("WBTC deployed to:", wbtcAddress);
  console.log("USDC deployed to:", usdcAddress);

  // 2. Deploy Oracle
  const MockOracle = await hre.ethers.getContractFactory("MockOracle");
  const oracle = await MockOracle.deploy();
  await oracle.waitForDeployment();
  const oracleAddress = await oracle.getAddress();
  console.log("Oracle deployed to:", oracleAddress);

  // Set Initial Prices
  await oracle.setPrice(wbtcAddress, hre.ethers.parseUnits("60000", 18));
  await oracle.setPrice(usdcAddress, hre.ethers.parseUnits("1", 18));

  // 3. Deploy Vault
  const CollateralVault = await hre.ethers.getContractFactory("CollateralVault");
  const vault = await CollateralVault.deploy(deployer.address);
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("Vault deployed to:", vaultAddress);

  // 4. Deploy Pool
  const LiquidityPool = await hre.ethers.getContractFactory("LiquidityPool");
  const pool = await LiquidityPool.deploy(usdcAddress, deployer.address);
  await pool.waitForDeployment();
  const poolAddress = await pool.getAddress();
  console.log("LiquidityPool deployed to:", poolAddress);

  // 5. Deploy LoanManager
  const LoanManager = await hre.ethers.getContractFactory("LoanManager");
  const manager = await LoanManager.deploy(
    vaultAddress,
    poolAddress,
    oracleAddress,
    wbtcAddress,
    usdcAddress,
    deployer.address
  );
  await manager.waitForDeployment();
  const managerAddress = await manager.getAddress();
  console.log("LoanManager deployed to:", managerAddress);

  // 6. Deploy LiquidationEngine
  const LiquidationEngine = await hre.ethers.getContractFactory("LiquidationEngine");
  const engine = await LiquidationEngine.deploy(managerAddress, vaultAddress);
  await engine.waitForDeployment();
  const engineAddress = await engine.getAddress();
  console.log("LiquidationEngine deployed to:", engineAddress);

  // 7. Setup Permissions
  console.log("Configuring permissions...");
  await (await vault.transferOwnership(managerAddress)).wait();
  await (await pool.transferOwnership(managerAddress)).wait();
  await (await manager.setLiquidationEngine(engineAddress)).wait();

  console.log("✅ Deployment and Setup Complete!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
