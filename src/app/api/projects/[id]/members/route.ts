import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { Project } from "@/models/project";
import { User } from "@/models/user";

type Context = { params: Promise<{ id: string }> };

// 멤버 추가
export async function POST(req: NextRequest, context: Context) {
  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await context.params;
  await connectDB();

  const project = await Project.findById(id);
  if (!project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  if (project.owner.toString() !== user.userId) {
    return NextResponse.json({ error: "소유자만 멤버를 관리할 수 있습니다." }, { status: 403 });
  }

  const { username, role = "viewer" } = await req.json();

  if (!username) {
    return NextResponse.json({ error: "username을 입력해주세요." }, { status: 400 });
  }

  if (!["editor", "viewer"].includes(role)) {
    return NextResponse.json({ error: "role은 editor 또는 viewer만 가능합니다." }, { status: 400 });
  }

  const targetUser = await User.findOne({ username });
  if (!targetUser) {
    return NextResponse.json({ error: "존재하지 않는 사용자입니다." }, { status: 404 });
  }

  const alreadyMember = project.members.some(
    (m: { user: { toString: () => string } }) => m.user.toString() === targetUser._id.toString()
  );
  if (alreadyMember) {
    return NextResponse.json({ error: "이미 프로젝트 멤버입니다." }, { status: 409 });
  }

  project.members.push({ user: targetUser._id, role });
  await project.save();
  await project.populate("members.user", "username");

  return NextResponse.json({ members: project.members }, { status: 201 });
}

// 멤버 역할 변경
export async function PATCH(req: NextRequest, context: Context) {
  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await context.params;
  await connectDB();

  const project = await Project.findById(id);
  if (!project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  if (project.owner.toString() !== user.userId) {
    return NextResponse.json({ error: "소유자만 멤버를 관리할 수 있습니다." }, { status: 403 });
  }

  const { username, role } = await req.json();

  if (!["editor", "viewer"].includes(role)) {
    return NextResponse.json({ error: "role은 editor 또는 viewer만 가능합니다." }, { status: 400 });
  }

  const targetUser = await User.findOne({ username });
  if (!targetUser) {
    return NextResponse.json({ error: "존재하지 않는 사용자입니다." }, { status: 404 });
  }

  const member = project.members.find(
    (m: { user: { toString: () => string } }) => m.user.toString() === targetUser._id.toString()
  );
  if (!member) {
    return NextResponse.json({ error: "프로젝트 멤버가 아닙니다." }, { status: 404 });
  }

  if (member.role === "owner") {
    return NextResponse.json({ error: "소유자의 역할은 변경할 수 없습니다." }, { status: 400 });
  }

  member.role = role;
  await project.save();
  await project.populate("members.user", "username");

  return NextResponse.json({ members: project.members });
}

// 멤버 제거
export async function DELETE(req: NextRequest, context: Context) {
  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await context.params;
  await connectDB();

  const project = await Project.findById(id);
  if (!project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  if (project.owner.toString() !== user.userId) {
    return NextResponse.json({ error: "소유자만 멤버를 관리할 수 있습니다." }, { status: 403 });
  }

  const { username } = await req.json();
  const targetUser = await User.findOne({ username });
  if (!targetUser) {
    return NextResponse.json({ error: "존재하지 않는 사용자입니다." }, { status: 404 });
  }

  if (targetUser._id.toString() === user.userId) {
    return NextResponse.json({ error: "소유자는 자신을 제거할 수 없습니다." }, { status: 400 });
  }

  project.members = project.members.filter(
    (m: { user: { toString: () => string } }) => m.user.toString() !== targetUser._id.toString()
  );
  await project.save();
  await project.populate("members.user", "username");

  return NextResponse.json({ members: project.members });
}
