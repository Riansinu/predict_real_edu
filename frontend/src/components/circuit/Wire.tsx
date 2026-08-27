type Props = {
  d: string;
  active?: boolean;
};

export default function Wire({ d, active }: Props) {
  return (
    <>
      <path d={d} fill="none" stroke="rgba(148, 163, 184, .18)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={active ? '#65e4ff' : 'rgba(226,232,240,.78)'} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}
