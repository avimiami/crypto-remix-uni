import React from 'react';
import { useAccount, useContractRead } from 'wagmi';
import { eduCoinABI, eduCoinAddress } from '../config/contracts';
import styles from '../styles/TokenInfo.module.css';

const TokenInfo: React.FC = () => {
  const { address } = useAccount();

  // Get user balance
  const { data: balance } = useContractRead({
    address: eduCoinAddress,
    abi: eduCoinABI,
    functionName: 'balanceOf',
    args: [address],
    watch: true,
  });

  // Get total supply
  const { data: totalSupply } = useContractRead({
    address: eduCoinAddress,
    abi: eduCoinABI,
    functionName: 'TOTAL_SUPPLY',
  });

  // Get total distributed
  const { data: totalDistributed } = useContractRead({
    address: eduCoinAddress,
    abi: eduCoinABI,
    functionName: 'totalDistributed',
    watch: true,
  });

  // Get liquidity triggered status
  const { data: liquidityTriggered } = useContractRead({
    address: eduCoinAddress,
    abi: eduCoinABI,
    functionName: 'liquidityTriggered',
    watch: true,
  });

  const formatNumber = (value: bigint | undefined) => {
    if (!value) return '0';
    return (Number(value) / 10**18).toLocaleString(undefined, {
      maximumFractionDigits: 2,
    });
  };

  const calculateProgress = () => {
    if (!totalSupply || !totalDistributed) return 0;
    return Number(totalDistributed) * 100 / Number(totalSupply);
  };

  return (
    <div className={styles.tokenInfo}>
      <h2 className={styles.title}>EDU-COIN Info</h2>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.label}>Your Balance</span>
          <span className={styles.value}>{formatNumber(balance)} EDU-COIN</span>
        </div>
        
        <div className={styles.stat}>
          <span className={styles.label}>Total Supply</span>
          <span className={styles.value}>{formatNumber(totalSupply)} EDU-COIN</span>
        </div>
        
        <div className={styles.stat}>
          <span className={styles.label}>Distribution Progress</span>
          <div className={styles.progressContainer}>
            <div 
              className={styles.progressBar} 
              style={{ width: `${calculateProgress()}%` }}
            ></div>
          </div>
          <span className={styles.progressText}>
            {formatNumber(totalDistributed)} / {formatNumber(totalSupply)} 
            ({calculateProgress().toFixed(2)}%)
          </span>
        </div>
        
        <div className={styles.stat}>
          <span className={styles.label}>Liquidity Status</span>
          <span className={`${styles.status} ${liquidityTriggered ? styles.active : styles.inactive}`}>
            {liquidityTriggered ? 'Liquidity Deployed' : 'Pending Liquidity'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TokenInfo;
