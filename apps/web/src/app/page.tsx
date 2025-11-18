import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-6xl font-bold text-gray-900 mb-6">
          Altaa<span className="text-primary-600">.ai</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Enterprise Multi-Tenant Management Platform
        </p>
        <div className="flex justify-center space-x-4">
          <Link href="/signup" className="btn btn-primary text-lg px-8 py-3">
            Get Started
          </Link>
          <Link href="/login" className="btn btn-secondary text-lg px-8 py-3">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
