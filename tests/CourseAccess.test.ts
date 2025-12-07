import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract, Signer } from "ethers";

describe("CourseAccess", function () {
  let eduCoin: Contract;
  let eduFaucet: Contract;
  let courseAccess: Contract;
  let owner: Signer;
  let user1: Signer;
  let user2: Signer;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    // Deploy EduCoin
    const EduCoin = await ethers.getContractFactory("EduCoin");
    eduCoin = await EduCoin.deploy();
    
    // Deploy EduFaucet
    const EduFaucet = await ethers.getContractFactory("EduFaucet");
    eduFaucet = await EduFaucet.deploy(await eduCoin.getAddress());
    
    // Deploy CourseAccess
    const CourseAccess = await ethers.getContractFactory("CourseAccess");
    courseAccess = await CourseAccess.deploy(await eduCoin.getAddress());
    
    // Set up EduCoin with faucet
    await eduCoin.setFaucetContract(await eduFaucet.getAddress());
    
    // Transfer tokens to faucet
    const faucetAllocation = await eduCoin.FAUCET_ALLOCATION();
    await eduCoin.transferToFaucet(faucetAllocation);
  });

  it("Should initialize with 5 courses", async function () {
    const courseCount = await courseAccess.getCourseCount();
    expect(courseCount).to.equal(5);
    
    // Check that first 3 courses are open
    for (let i = 0; i < 3; i++) {
      const course = await courseAccess.getCourse(i);
      expect(course.isGated).to.be.false;
    }
    
    // Check that last 2 courses are gated
    for (let i = 3; i < 5; i++) {
      const course = await courseAccess.getCourse(i);
      expect(course.isGated).to.be.true;
    }
  });

  it("Should allow access to open courses for all users", async function () {
    // Check access for first 3 courses (open)
    for (let i = 0; i < 3; i++) {
      expect(await courseAccess.canAccessCourse(await user1.getAddress(), i)).to.be.true;
      expect(await courseAccess.canAccessCourse(await user2.getAddress(), i)).to.be.true;
    }
  });

  it("Should restrict access to gated courses based on token ownership", async function () {
    // Initially, no user has tokens, so gated courses should be inaccessible
    for (let i = 3; i < 5; i++) {
      expect(await courseAccess.canAccessCourse(await user1.getAddress(), i)).to.be.false;
      expect(await courseAccess.canAccessCourse(await user2.getAddress(), i)).to.be.false;
    }
    
    // Give tokens to user1 via faucet
    await eduFaucet.connect(user1).claimTokens();
    
    // Now user1 should have access to gated courses, but user2 still shouldn't
    for (let i = 3; i < 5; i++) {
      expect(await courseAccess.canAccessCourse(await user1.getAddress(), i)).to.be.true;
      expect(await courseAccess.canAccessCourse(await user2.getAddress(), i)).to.be.false;
    }
  });

  it("Should allow owner to add new courses", async function () {
    const initialCourseCount = await courseAccess.getCourseCount();
    
    await courseAccess.addCourse("New Course", true, "ipfs://newcourse");
    
    const newCourseCount = await courseAccess.getCourseCount();
    expect(newCourseCount).to.equal(initialCourseCount + 1n);
    
    const newCourse = await courseAccess.getCourse(initialCourseCount);
    expect(newCourse.name).to.equal("New Course");
    expect(newCourse.isGated).to.be.true;
    expect(newCourse.contentURI).to.equal("ipfs://newcourse");
  });

  it("Should allow owner to update courses", async function () {
    await courseAccess.updateCourse(0, "Updated Course", true, "ipfs://updated");
    
    const updatedCourse = await courseAccess.getCourse(0);
    expect(updatedCourse.name).to.equal("Updated Course");
    expect(updatedCourse.isGated).to.be.true;
    expect(updatedCourse.contentURI).to.equal("ipfs://updated");
  });

  it("Should not allow non-owners to add or update courses", async function () {
    await expect(courseAccess.connect(user1).addCourse("Unauthorized", false, "ipfs://unauth"))
      .to.be.reverted;
    
    await expect(courseAccess.connect(user1).updateCourse(0, "Unauthorized", false, "ipfs://unauth"))
      .to.be.reverted;
  });
});
