import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {PayPoster} from "@/components/PayPoster";
import {isReservedPath, normalizeUsernameParam} from "@/lib/routes";
import {formatRequestAmount, parseRequestAmount} from "@/lib/payLink";

type Props = {
  params: Promise<{username: string}>;
  searchParams: Promise<{amount?: string | string[]}>;
};

export async function generateMetadata({params, searchParams}: Props): Promise<Metadata> {
  const username = normalizeUsernameParam((await params).username);
  if (!username || isReservedPath(username)) return {title: "Not found", robots: {index: false}};
  const amount = parseRequestAmount((await searchParams).amount);
  return {
    title: amount
      ? `Pay @${username} ${formatRequestAmount(amount)} NIGHT · QR`
      : `Pay @${username} · QR`,
    robots: {index: false},
  };
}

export default async function PayPosterPage({params, searchParams}: Props) {
  const username = normalizeUsernameParam((await params).username);
  if (!username || isReservedPath(username)) notFound();
  const amount = parseRequestAmount((await searchParams).amount);
  return <PayPoster username={username} amount={amount} />;
}
