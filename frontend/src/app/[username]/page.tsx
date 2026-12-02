import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {ProfilePage} from "@/components/ProfilePage";
import {
  isReservedPath,
  normalizeUsernameParam,
} from "@/lib/routes";
import {formatRequestAmount, parseRequestAmount} from "@/lib/payLink";

type Props = {
  params: Promise<{username: string}>;
  searchParams: Promise<{amount?: string | string[]}>;
};

export async function generateMetadata({params, searchParams}: Props): Promise<Metadata> {
  const {username: raw} = await params;
  const username = normalizeUsernameParam(raw);
  if (!username || isReservedPath(username)) {
    return {title: "Not found", robots: {index: false}};
  }
  const amount = parseRequestAmount((await searchParams).amount);
  const title = amount
    ? `@${username} requests ${formatRequestAmount(amount)} NIGHT`
    : `Pay @${username}`;
  const description = amount
    ? `Pay @${username} ${formatRequestAmount(amount)} NIGHT privately on Midnight. The tip is sealed to their .night passport.`
    : `Pay @${username} privately in NIGHT on Midnight. Tips are sealed to their .night passport.`;
  return {
    title,
    description,
    alternates: {canonical: `/${username}`},
    openGraph: {title, description},
    twitter: {title, description},
  };
}

export default async function UsernameProfilePage({params, searchParams}: Props) {
  const {username: raw} = await params;
  const username = normalizeUsernameParam(raw);
  if (!username || isReservedPath(username)) notFound();
  const amount = parseRequestAmount((await searchParams).amount);
  return <ProfilePage username={username} amount={amount} />;
}
