import Link from "next/link";
export default function NotFound() {
  return (<div className="grid min-h-screen place-items-center bg-navy text-center text-white"><div><p className="font-mono">404</p><h1 className="h1 mt-3">That page is not here</h1><Link href="/" className="btn-white mt-8">Back to the homepage</Link></div></div>);
}
