import About from "../../Components/About";
import Contact from "../../Components/Contact";
import Education from "../../Components/Education";
import Experience from "../../Components/Experience";
import Footer from "../../Components/Footer";
import Header from "../../Components/Header";
import Projects from "../../Components/Projects";
import Skills from "../../Components/Skills";
import Social from "../../Components/Social";

type Props = {
  width: number;
};

export default function PortfolioPreview({ width }: Props) {
  return (
    <div
      style={{ width, maxWidth: "100%" }}
      className="mx-auto bg-[#020c1b] shadow-2xl overflow-hidden rounded-lg border border-[var(--admin-border)] [&_*]:pointer-events-auto"
    >
      <div className="max-h-[70vh] overflow-y-auto overscroll-contain">
        <Header />
        <About />
        <Education />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
        <Footer />
        <Social />
      </div>
    </div>
  );
}