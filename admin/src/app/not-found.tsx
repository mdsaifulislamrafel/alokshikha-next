import Link from "next/link";

export default function NotFound() {
  return (
    <main className="my-32 w-full flex justify-center font-mr">
      <div className="relative flex flex-col items-center justify-center">
        <h1
          className="inline-block text-black text-6xl font-bold w-full capitalize xl:text-8xl text-center"
        >
          404
        </h1>
        <h2
          className="inline-block text-black text-5xl font-semibold w-full capitalize xl:text-6xl text-center mt-4 tracking-wide leading-snug"
        >
          Page Not Found!
        </h2>
        <Link
          href="/"
          className="self-center mt-8 inline-block rounded-lg border-2 border-black text-black px-6 py-3
          font-semibold hover:bg-black hover:text-white transition-all duration-300"
        >
          Go To Home
        </Link>
      </div>
    </main>
  );
}
