import React, { useEffect, useState } from 'react';
import { useAccount, useContractRead } from 'wagmi';
import CourseCard from './CourseCard';
import { courseAccessABI, courseAccessAddress } from '../config/contracts';
import styles from '../styles/CourseList.module.css';

interface Course {
  id: number;
  name: string;
  isGated: boolean;
  contentURI: string;
  canAccess: boolean;
}

const CourseList: React.FC = () => {
  const { address } = useAccount();
  const [courses, setCourses] = useState<Course[]>([]);

  // Get course count
  const { data: courseCount } = useContractRead({
    address: courseAccessAddress,
    abi: courseAccessABI,
    functionName: 'getCourseCount',
  });

  useEffect(() => {
    const fetchCourses = async () => {
      if (!courseCount || !address) return;
      
      const coursePromises = [];
      for (let i = 0; i < Number(courseCount); i++) {
        coursePromises.push(fetchCourseData(i));
      }
      
      const fetchedCourses = await Promise.all(coursePromises);
      setCourses(fetchedCourses);
    };
    
    fetchCourses();
  }, [courseCount, address]);

  const fetchCourseData = async (id: number): Promise<Course> => {
    // Get course details
    const courseDetails: any = await fetch(`/api/courses/${id}`).then(res => res.json());
    
    // Check if user can access the course
    const accessStatus: any = await fetch(`/api/courses/${id}/access?address=${address}`).then(res => res.json());
    
    return {
      id,
      name: courseDetails.name,
      isGated: courseDetails.isGated,
      contentURI: courseDetails.contentURI,
      canAccess: accessStatus.canAccess
    };
  };

  return (
    <div className={styles.courseList}>
      {courses.length > 0 ? (
        courses.map((course) => (
          <CourseCard 
            key={course.id} 
            course={course} 
          />
        ))
      ) : (
        <div className={styles.loading}>Loading courses...</div>
      )}
    </div>
  );
};

export default CourseList;
