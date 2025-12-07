import React, { useState } from 'react';
import styles from '../styles/CourseCard.module.css';

interface CourseProps {
  course: {
    id: number;
    name: string;
    isGated: boolean;
    contentURI: string;
    canAccess: boolean;
  };
}

const CourseCard: React.FC<CourseProps> = ({ course }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    if (!course.isGated || course.canAccess) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div className={`${styles.card} ${course.isGated ? styles.gated : styles.open}`}>
      <div className={styles.header} onClick={toggleExpand}>
        <h3>{course.name}</h3>
        <div className={styles.status}>
          {course.isGated ? (
            course.canAccess ? (
              <span className={styles.accessible}>Accessible</span>
            ) : (
              <span className={styles.locked}>Locked</span>
            )
          ) : (
            <span className={styles.free}>Free</span>
          )}
        </div>
      </div>
      
      {isExpanded && (
        <div className={styles.content}>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl. Nullam auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl.</p>
          <p>Nullam auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl. Nullam auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl.</p>
        </div>
      )}
      
      {!isExpanded && course.isGated && !course.canAccess && (
        <div className={styles.lockMessage}>
          <p>This course requires EDU-COIN tokens to access.</p>
          <p>Claim tokens from the faucet to unlock this content.</p>
        </div>
      )}
    </div>
  );
};

export default CourseCard;
