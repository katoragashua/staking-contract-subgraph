import {
  EmergencyWithdrawn as EmergencyWithdrawnEvent,
  RewardsClaimed as RewardsClaimedEvent,
  Staked as StakedEvent,
  Withdrawn as WithdrawnEvent,
} from "../generated/StakingContract/StakingContract";
import {
  EmergencyWithdrawn,
  RewardsClaimed,
  Staked,
  Withdrawn,
  User,
} from "../generated/schema";
import { BigInt, Address, Bytes, ethereum } from "@graphprotocol/graph-ts";

// Utility function to load or create a User entity
function loadOrCreateUser(address: Address): User {
  let user = User.load(address.toHex());
  
  if (user == null) {
    user = new User(address.toHex());
    user.address = address;
    user.totalStaked = BigInt.fromI32(0);
    user.totalWithdrawn = BigInt.fromI32(0);
    user.totalRewardsClaimed = BigInt.fromI32(0);
    user.totalEmergencyWithdrawn = BigInt.fromI32(0);
    user.stakingCount = BigInt.fromI32(0);
    user.withdrawalCount = BigInt.fromI32(0);
    user.rewardsClaimedCount = BigInt.fromI32(0);
    user.emergencyWithdrawalCount = BigInt.fromI32(0);
    user.createdAt = BigInt.fromI32(0);
    user.updatedAt = BigInt.fromI32(0);
  }
  
  return user;
}

// Utility function to generate unique ID for events
function generateEventId(event: ethereum.Event): Bytes {
  let idString = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  return Bytes.fromUTF8(idString) as Bytes;
}

export function handleStaked(event: StakedEvent): void {
  if (event.params.user.equals(Address.zero()) || event.params.amount.isZero()) {
    return;
  }

  // Load or create User entity
  let user = loadOrCreateUser(event.params.user);
  
  // Create Staked entity
  let staked = new Staked(generateEventId(event));
  staked.user = user.id; // Assign User entity's ID (string)
  staked.amount = event.params.amount;
  staked.timestamp = event.params.timestamp;
  staked.newTotalStaked = event.params.newTotalStaked;
  staked.currentRewardRate = event.params.currentRewardRate;
  staked.blockNumber = event.block.number;
  staked.transactionHash = event.transaction.hash;

  // Update User entity
  user.totalStaked = user.totalStaked.plus(event.params.amount);
  user.stakingCount = user.stakingCount.plus(BigInt.fromI32(1));
  user.updatedAt = event.block.timestamp;

  if (user.createdAt.equals(BigInt.fromI32(0))) {
    user.createdAt = event.block.timestamp;
  }

  // Save entities
  staked.save();
  user.save();
}

export function handleWithdrawn(event: WithdrawnEvent): void {
  if (event.params.user.equals(Address.zero()) || event.params.amount.isZero()) {
    return;
  }

  let user = loadOrCreateUser(event.params.user);
  
  let withdrawn = new Withdrawn(generateEventId(event));
  withdrawn.user = user.id; // Assign User entity's ID (string)
  withdrawn.amount = event.params.amount;
  withdrawn.timestamp = event.params.timestamp;
  withdrawn.newTotalStaked = event.params.newTotalStaked;
  withdrawn.currentRewardRate = event.params.currentRewardRate;
  withdrawn.rewardsAccrued = event.params.rewardsAccrued;
  withdrawn.blockNumber = event.block.number;
  withdrawn.transactionHash = event.transaction.hash;

  user.totalWithdrawn = user.totalWithdrawn.plus(event.params.amount);
  user.withdrawalCount = user.withdrawalCount.plus(BigInt.fromI32(1));
  user.updatedAt = event.block.timestamp;

  if (user.createdAt.equals(BigInt.fromI32(0))) {
    user.createdAt = event.block.timestamp;
  }

  withdrawn.save();
  user.save();
}

export function handleRewardsClaimed(event: RewardsClaimedEvent): void {
  if (event.params.user.equals(Address.zero()) || event.params.amount.isZero()) {
    return;
  }

  let user = loadOrCreateUser(event.params.user);
  
  let rewardsClaimed = new RewardsClaimed(generateEventId(event));
  rewardsClaimed.user = user.id; // Assign User entity's ID (string)
  rewardsClaimed.amount = event.params.amount;
  rewardsClaimed.timestamp = event.params.timestamp;
  rewardsClaimed.newPendingRewards = event.params.newPendingRewards;
  rewardsClaimed.totalStaked = event.params.totalStaked;
  rewardsClaimed.blockNumber = event.block.number;
  rewardsClaimed.transactionHash = event.transaction.hash;

  user.totalRewardsClaimed = user.totalRewardsClaimed.plus(event.params.amount);
  user.rewardsClaimedCount = user.rewardsClaimedCount.plus(BigInt.fromI32(1));
  user.updatedAt = event.block.timestamp;

  if (user.createdAt.equals(BigInt.fromI32(0))) {
    user.createdAt = event.block.timestamp;
  }

  rewardsClaimed.save();
  user.save();
}

export function handleEmergencyWithdrawn(event: EmergencyWithdrawnEvent): void {
  if (event.params.user.equals(Address.zero()) || event.params.amount.isZero()) {
    return;
  }

  let user = loadOrCreateUser(event.params.user);
  
  let emergencyWithdrawn = new EmergencyWithdrawn(generateEventId(event));
  emergencyWithdrawn.user = user.id; // Assign User entity's ID (string)
  emergencyWithdrawn.amount = event.params.amount;
  emergencyWithdrawn.penalty = event.params.penalty;
  emergencyWithdrawn.timestamp = event.params.timestamp;
  emergencyWithdrawn.newTotalStaked = event.params.newTotalStaked;
  emergencyWithdrawn.blockNumber = event.block.number;
  emergencyWithdrawn.transactionHash = event.transaction.hash;

  user.totalEmergencyWithdrawn = user.totalEmergencyWithdrawn.plus(event.params.amount);
  user.emergencyWithdrawalCount = user.emergencyWithdrawalCount.plus(BigInt.fromI32(1));
  user.updatedAt = event.block.timestamp;

  if (user.createdAt.equals(BigInt.fromI32(0))) {
    user.createdAt = event.block.timestamp;
  }

  emergencyWithdrawn.save();
  user.save();
}