import { cn } from "@/lib/cn";

interface InfoTableProps {
  caption: string;
  columns: string[];
  rows: (string | React.ReactNode)[][];
  className?: string;
}

/**
 * Мэдээллийн хуудасны энгийн хүснэгт. Утсан дээр хэвтээ гүйлгэнэ —
 * баганыг нурааснаас хүснэгт хэлбэрээ хадгалсан нь ойлгомжтой.
 */
export function InfoTable({ caption, columns, rows, className }: InfoTableProps) {
  return (
    <div className={cn("-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0", className)}>
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink">
            {columns.map((col) => (
              <th key={col} scope="col" className="eyebrow py-3 pr-4 font-medium text-muted">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className={cn("py-4 pr-4 align-top leading-relaxed", j === 0 && "font-medium")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
