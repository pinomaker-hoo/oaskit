import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { Project } from "@/models/project";

type Context = { params: Promise<{ id: string }> };

// 프로젝트 상세 조회
export async function GET(req: NextRequest, context: Context) {
  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await context.params;
  await connectDB();

  const project = await Project.findById(id)
    .populate("owner", "username")
    .populate("members.user", "username");

  if (!project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  const isMember = project.members.some(
    (m: { user: { _id: { toString: () => string } } }) => m.user._id.toString() === user.userId
  );
  if (!isMember) {
    return NextResponse.json({ error: "접근 권한이 없습니다." }, { status: 403 });
  }

  return NextResponse.json({ project });
}

// 프로젝트 수정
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

  const member = project.members.find(
    (m: { user: { toString: () => string }; role: string }) => m.user.toString() === user.userId
  );
  if (!member || !["owner", "editor"].includes(member.role)) {
    return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });
  }

  const { name, description } = await req.json();

  if (name !== undefined) project.name = name.trim();
  if (description !== undefined) project.description = description.trim();

  await project.save();
  await project.populate("owner", "username");
  await project.populate("members.user", "username");

  return NextResponse.json({ project });
}

// 프로젝트 삭제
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
    return NextResponse.json({ error: "소유자만 삭제할 수 있습니다." }, { status: 403 });
  }

  await Project.findByIdAndDelete(id);
  return NextResponse.json({ message: "프로젝트가 삭제되었습니다." });
}
