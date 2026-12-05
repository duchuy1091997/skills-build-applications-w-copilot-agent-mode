import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || type.trim().length === 0
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes < 1
  ) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw Object.assign(new Error('Invalid activity reference'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity references a missing user or team'), { status: 404 });
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const { name, mascot, members = [] } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (
    typeof name !== 'string'
    || name.trim().length === 0
    || typeof mascot !== 'string'
    || mascot.trim().length === 0
    || !Array.isArray(members)
  ) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const memberIds = members.map((member) => {
    if (typeof member !== 'string' || !mongoose.isValidObjectId(member)) {
      throw Object.assign(new Error('Invalid team member reference'), { status: 400 });
    }
    return new mongoose.Types.ObjectId(member);
  });

  const foundMembers = memberIds.length
    ? await User.find({ _id: { $in: memberIds } }).lean()
    : [];
  if (foundMembers.length !== memberIds.length) {
    throw Object.assign(new Error('Team references a missing user'), { status: 404 });
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });

  if (memberIds.length) {
    await Promise.all([
      User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } }),
      Team.updateMany(
        { _id: { $ne: team._id }, members: { $in: memberIds } },
        { $pull: { members: { $in: memberIds } } },
      ),
    ]);
  }

  return team;
}

export async function getLeaderboard() {
  const entries = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
    {
      $lookup: {
        from: Team.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'team',
      },
    },
    { $unwind: '$team' },
    { $sort: { totalPoints: -1, 'team.name': 1 } },
  ]);

  return entries.map((entry, index) => ({
    teamName: entry.team.name,
    totalPoints: entry.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  if (typeof userEmail !== 'string' || userEmail.trim().length === 0) {
    throw Object.assign(new Error('Unknown user'), { status: 404 });
  }

  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw Object.assign(new Error('Unknown user'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .lean();

  const activityType = recentActivity?.type?.toLowerCase();
  let focus = user.fitnessGoal?.toLowerCase();
  if (activityType === 'run' || activityType === 'cycle') focus = 'endurance';
  if (activityType === 'strength') focus = 'strength';
  if (activityType === 'walk') focus = 'mobility';

  const workouts = await Workout.find(focus ? { focus } : {}).lean();
  if (!workouts.length) {
    return [];
  }

  const reason = activityType
    ? `Matches your ${activityType} activity and ${focus} fitness goal`
    : `Matches your ${focus} fitness goal`;

  return workouts.map((workout) => ({ ...workout, reason }));
}

export { User };
