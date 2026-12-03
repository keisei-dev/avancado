"use client";

import Link from "next/link";
import { LEGAL_LINKS } from "./nav-items";

export function Footer() {
    return (
        <footer className="mt-auto border-t border-line px-4 py-6 text-center text-sm text-muted">
            <div className="flex flex-wrap justify-center gap-4">
                {LEGAL_LINKS.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className="hover:text-brown focus-visible:shadow-focus focus-visible:outline-none"
                    >
                        {link.label}
                    </Link>
                ))}
            </div>
            <p className="mt-2">© 2024 Avancado · Made for Vancouver’s pets and their people.</p>
        </footer>
    );
}