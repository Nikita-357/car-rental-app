import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react"
import Link from "next/link"

export default function Footer() {
    return (
        <footer className="bg-neutral-900 text-neutral-300 pt-16 pb-8" suppressHydrationWarning>
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                    {/* Brand Section */}
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-white tracking-tight">
                            Drive<span className="text-primary">Hub</span>
                        </h2>
                        <p className="text-sm leading-relaxed text-neutral-400">
                            Premium car rental services in Delhi NCR. Experience the joy of driving with our diverse fleet of luxury
                            and economy vehicles.
                        </p>
                        <div className="flex gap-4">
                            <Link href="#" className="hover:text-primary transition-colors">
                                <Facebook size={20} />
                            </Link>
                            <Link href="#" className="hover:text-primary transition-colors">
                                <Twitter size={20} />
                            </Link>
                            <Link href="#" className="hover:text-primary transition-colors">
                                <Instagram size={20} />
                            </Link>
                            <Link href="#" className="hover:text-primary transition-colors">
                                <Linkedin size={20} />
                            </Link>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-6">Quick Links</h3>
                        <ul className="space-y-4 text-sm">
                            <li>
                                <Link href="/" className="hover:text-primary transition-colors">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/auth/login" className="hover:text-primary transition-colors">
                                    Find a Car
                                </Link>
                            </li>
                            <li>
                                <Link href="/auth/signup" className="hover:text-primary transition-colors">
                                    Register
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-primary transition-colors">
                                    About Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-6">Contact Us</h3>
                        <ul className="space-y-4 text-sm font-medium">
                            <li className="flex items-center gap-3">
                                <MapPin size={18} className="text-primary shrink-0" />
                                <span>Connaught Place, New Delhi, 110001</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone size={18} className="text-primary shrink-0" />
                                <span>+91 11 1234 5678</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail size={18} className="text-primary shrink-0" />
                                <span>support@drivehub.in</span>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h3 className="text-lg font-bold text-white mb-6">Newsletter</h3>
                        <p className="text-sm text-neutral-400 mb-4">Subscribe to get special offers and updates.</p>
                        <form className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Email address"
                                className="bg-neutral-800 border-none rounded-lg px-4 py-2 text-sm w-full focus:ring-2 focus:ring-primary outline-none"
                            />
                            <button className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                                Join
                            </button>
                        </form>
                    </div>
                </div>

                <div className="border-t border-neutral-800 pt-8 mt-8 flex flex-col md:row items-center justify-between gap-4 text-xs text-neutral-500">
                    <p>© 2026 DriveHub Rental Services. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link href="#" className="hover:text-neutral-300">
                            Privacy Policy
                        </Link>
                        <Link href="#" className="hover:text-neutral-300">
                            Terms of Service
                        </Link>
                        <Link href="#" className="hover:text-neutral-300">
                            Refund Policy
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}
