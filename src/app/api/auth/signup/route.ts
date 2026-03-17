import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/user";
import { signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: "username과 password를 입력해주세요." }, { status: 400 });
    }

    if (username.length < 3 || username.length > 20) {
      return NextResponse.json({ error: "username은 3~20자여야 합니다." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "password는 6자 이상이어야 합니다." }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ username });
    if (existing) {
      return NextResponse.json({ error: "이미 존재하는 username입니다." }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ username, password: hashed });

    const token = await signToken({ userId: user._id.toString(), username: user.username });

    const res = NextResponse.json({ user: { id: user._id, username: user.username } });
    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
