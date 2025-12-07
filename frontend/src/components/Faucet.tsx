import React, { useState } from 'react';
import { useAccount, useContractRead, useContractWrite, useWaitForTransaction } from 'wagmi';
import { eduFaucetABI, eduFaucetAddress } from '../config/contracts';
import styles from '../styles/Faucet.module.css';

const Faucet: React.FC = () => {
  const { address } = useAccount();
  const [isLoading, setIsLoading] = useState(false);

  // Check if user can claim
  const { data: canClaim } = useContractRead({
    address: eduFaucetAddress,
    abi: eduFaucetABI,
    functionName: 'canClaim',
    args: [address],
    watch: true,
  });

  // Get time until next claim
  const { data: timeUntilNextClaim } = useContractRead({
    address: eduFaucetAddress,
    abi: eduFaucetABI,
    functionName: 'timeUntilNextClaim',
    args: [address],
    watch: true,
  });

  // Get claim amount
  const { data: claimAmount } = useContractRead({
    address: eduFaucetAddress,
    abi: eduFaucetABI,
    functionName: 'claimAmount',
  });

  // Claim tokens
  const { write: claimTokens, data: claimData } = useContractWrite({
    address: eduFaucetAddress,
    abi: eduFaucetABI,
    functionName: 'claimTokens',
  });

  // Wait for transaction
  const { isLoading: isClaimLoading, isSuccess: isClaimSuccess } = useWaitForTransaction({
    hash: claimData?.hash,
  });

  const handleClaim = () => {
    setIsLoading(true);
    claimTokens();
  };

  const formatTime = (seconds: bigint) => {
    if (!seconds) return '0 seconds';
    const days = seconds / 86400n;
    const hours = (seconds % 86400n) / 3600n;
    const minutes = (seconds % 3600n) / 60n;
    const remainingSeconds = seconds % 60n;

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;
    return `${remainingSeconds}s`;
  };

  return (
    <div className={styles.faucet}>
      <h2 className={styles.title}>EDU-COIN Faucet</h2>
      <div className={styles.info}>
        <p>Claim {claimAmount ? Number(claimAmount) / 10**18 : '100'} EDU-COIN tokens once per week</p>
        {canClaim ? (
          <button 
            onClick={handleClaim} 
            disabled={isLoading || isClaimLoading} 
            className={styles.claimButton}
          >
            {isLoading || isClaimLoading ? 'Claiming...' : 'Claim Tokens'}
          </button>
        ) : (
          <div className={styles.cooldown}>
            <p>Next claim available in:</p>
            <p className={styles.timer}>{formatTime(timeUntilNextClaim || 0n)}</p>
          </div>
        )}
        {isClaimSuccess && (
          <div className={styles.success}>Tokens claimed successfully!</div>
        )}
      </div>
    </div>
  );
};

export default Faucet;
