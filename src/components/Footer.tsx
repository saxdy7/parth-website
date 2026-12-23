import Image from "next/image";
import { site } from "@/content";
import { Roll } from "./Roll";

/** The finished world once more: the accent colour, with the portrait standing in it. */
export function Footer() {
  const { portrait } = site.hero;
  return (
    <footer className="foot relative z-10 overflow-hidden bg-accent text-on-accent">
      <div className="relative flex min-h-[86dvh] flex-col justify-between px-[clamp(1.25rem,2.4vw,2.5rem)] pb-6 max-md:pb-[98vw] pt-[max(9vw,6rem)] md:pt-[8vw]">
        <p className="text-center text-[clamp(3.4rem,13.4vw,15.5rem)] font-bold leading-[0.86] tracking-[-0.06em] [font-stretch:112%]">{site.footer.line}</p>
        <Image
          src={portrait.src}
          alt=""
          width={860}
          height={Math.round(860 / portrait.aspect)}
          sizes="(max-width: 768px) 110vw, 60vw"
          className="foot-person absolute bottom-0 left-1/2 w-[118vw] max-w-none -translate-x-[58%] md:h-[74%] md:w-auto"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-x-10 gap-y-6 max-md:mt-10">
          <ul className="space-y-0.5 text-lg font-semibold">
            {site.contact.socials.map((social) => (
              <li key={social.href}>
                <a className="rolls inline-block py-1.5" href={social.href} target="_blank" rel="noopener noreferrer"><Roll>{social.label}</Roll></a>
              </li>
            ))}
          </ul>
          <div className="text-right text-[0.9375rem] font-medium">
            <a href="#hero" className="rolls inline-block py-2 text-lg font-semibold"><Roll>Back to top</Roll></a>
            <p>{site.name}, {site.role.toLowerCase()}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
