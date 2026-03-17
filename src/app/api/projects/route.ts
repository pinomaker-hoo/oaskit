import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { Project } from "@/models/project";

// 프로젝트 목록 조회
export async function GET(req: NextRequest) {
  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  await connectDB();

  const projects = await Project.find({
    $or: [{ owner: user.userId }, { "members.user": user.userId }],
  })
    .populate("owner", "username")
    .populate("members.user", "username")
    .sort({ updatedAt: -1 });

  return NextResponse.json({ projects });
}

// 프로젝트 생성
export async function POST(req: NextRequest) {
  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  try {
    const { name, description } = await req.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: "프로젝트 이름을 입력해주세요." }, { status: 400 });
    }

    await connectDB();

    const project = await Project.create({
      name: name.trim(),
      description: description?.trim() || "",
      owner: user.userId,
      members: [{ user: user.userId, role: "owner" }],
    });

    await project.populate("owner", "username");
    await project.populate("members.user", "username");

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Create project error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
