import Link from "next/link";

export default function Home() {
  return (
    <div className="my-6 px-4 max-w-md mx-auto">
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold">Welcome to Job Tracker</h1>
        <p className="text-gray-600">Track your job applications efficiently</p>
        <Link href="/auth/login" className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer">
          Get Started
        </Link>
      </div>
    </div>
  );
}
