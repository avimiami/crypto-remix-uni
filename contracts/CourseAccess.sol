// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CourseAccess is Ownable {
    IERC20 public eduCoin;
    
    struct Course {
        string name;
        bool isGated;
        string contentURI;
    }
    
    Course[] public courses;
    
    event CourseAdded(uint256 indexed courseId, string name, bool isGated);
    event CourseUpdated(uint256 indexed courseId, string name, bool isGated);
    
    constructor(address _eduCoinAddress) Ownable(msg.sender) {
        eduCoin = IERC20(_eduCoinAddress);
        
        // Initialize with 5 courses as per specification
        // 3 open courses
        addCourse("Introduction to Blockchain", false, "ipfs://course1");
        addCourse("Cryptocurrency Basics", false, "ipfs://course2");
        addCourse("Web3 Fundamentals", false, "ipfs://course3");
        
        // 2 gated courses
        addCourse("Advanced Smart Contract Development", true, "ipfs://course4");
        addCourse("DeFi Masterclass", true, "ipfs://course5");
    }
    
    function addCourse(string memory name, bool isGated, string memory contentURI) public onlyOwner {
        courses.push(Course({
            name: name,
            isGated: isGated,
            contentURI: contentURI
        }));
        
        emit CourseAdded(courses.length - 1, name, isGated);
    }
    
    function updateCourse(uint256 courseId, string memory name, bool isGated, string memory contentURI) external onlyOwner {
        require(courseId < courses.length, "Course does not exist");
        
        Course storage course = courses[courseId];
        course.name = name;
        course.isGated = isGated;
        course.contentURI = contentURI;
        
        emit CourseUpdated(courseId, name, isGated);
    }
    
    function getCourseCount() external view returns (uint256) {
        return courses.length;
    }
    
    function getCourse(uint256 courseId) external view returns (string memory name, bool isGated, string memory contentURI) {
        require(courseId < courses.length, "Course does not exist");
        Course memory course = courses[courseId];
        return (course.name, course.isGated, course.contentURI);
    }
    
    function canAccessCourse(address user, uint256 courseId) external view returns (bool) {
        require(courseId < courses.length, "Course does not exist");
        
        if (!courses[courseId].isGated) {
            return true; // Open courses are accessible to everyone
        }
        
        // For gated courses, check if the user has any EDU-COIN
        return eduCoin.balanceOf(user) > 0;
    }
}
