import mercury from "./assets/mercury.webp";
import fusionMovie from "../../motion/fusion-graph.mp4";
import fusionPoster from "../../motion/fusion-poster.png";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Download, ArrowUpRight, RotateCcw } from "lucide-react";
import { draw, defaults } from "./metal";
import mark from "../../marks/transparent.png";
import avatar from "../../marks/github-avatar.png";
import logo from "../../marks/quicksilver-on-dark.png";
import movie from "../../motion/intro.mp4";
import poster from "../../motion/poster.png";
const assets = import.meta.glob<string>("../../marks/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});
const archive = import.meta.glob<string>("../../concepts/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});
const limits = {
  angle: [25, 55],
  radius: [215, 270],
  tube: [46, 78],
  tail: [375, 455],
  bead: [14, 32],
};
const colors = {
  Midnight: "#060C20",
  Panel: "#101C35",
  Horizon: "#206DBC",
  Rose: "#FF6591",
  Ice: "#98F6FF",
  Silver: "#E5EEF4",
  Steel: "#A9BCD5",
  White: "#FFFFFF",
};
function save(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
function Lab() {
  const [p, set] = useState(defaults),
    [axis, toggle] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      canvas.current
        ?.getContext("2d")
        ?.putImageData(new ImageData(draw(1024, p), 1024), 0, 0),
    );
    return () => cancelAnimationFrame(id);
  }, [p]);
  return (
    <div className="grid md:grid-cols-2 items-center gap-10">
      <div className="relative border bg-black overflow-hidden">
        <canvas
          aria-label="Parametric Q"
          className="w-full"
          ref={canvas}
          width="1024"
          height="1024"
        />
        {axis && (
          <div
            className="absolute top-1/2 w-full border-t border-dashed border-primary"
            style={{ transform: "rotate(" + p.angle + "deg)" }}
          />
        )}
      </div>
      <div>
        <Badge>Motion variant</Badge>
        <h3>One line of force</h3>
        <p>
          The entry bead, ring center and tail share one axis. Measurements use
          a 1024 × 1024 canvas centered at (512, 512). Radius follows the tube
          centerline. Tube and bead values are radii. Tail measures from center
          to tip bead.
        </p>
        {(Object.keys(p) as (keyof typeof p)[]).map((k) => (
          <div key={k} className="my-5">
            <div className="flex justify-between capitalize">
              {k}{" "}
              <code>
                {p[k]}
                {k === "angle" ? "°" : " px"}
              </code>
            </div>
            <Slider
              aria-label={k}
              className="mt-2"
              min={limits[k][0]}
              max={limits[k][1]}
              value={[p[k]]}
              onValueChange={(v) =>
                set({ ...p, [k]: Array.isArray(v) ? v[0] : v })
              }
            />
          </div>
        ))}
        <label className="flex gap-3 mb-6">
          <Switch checked={axis} onCheckedChange={toggle} /> Show axis
        </label>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => save(canvas.current!.toDataURL(), "quicksilver.png")}
          >
            <Download />
            PNG
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              save(
                "data:application/json," +
                  encodeURIComponent(JSON.stringify(p, null, 2)),
                "geometry.json",
              )
            }
          >
            JSON
          </Button>
          <Button variant="ghost" onClick={() => set(defaults)}>
            <RotateCcw />
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
export default function App() {
  const [copied, copy] = useState(""),
    [name, rename] = useState("Quicksilver");
  return (
    <main className="mx-auto max-w-6xl px-5 md:px-12">
      <header className="flex flex-wrap items-center gap-5 py-6 border-b">
        <strong className="mr-auto text-xl">Quicksilver</strong>
        <nav className="flex gap-4 flex-wrap">
          {["Assets", "Mercury", "Mark", "Motion", "Tokens", "UI", "Archive"].map((x) => (
            <a key={x} href={"#" + x}>
              {x}
            </a>
          ))}
        </nav>
      </header>
      <div className="identity-hero grid md:grid-cols-2 items-center py-10">
        <div>
          <small>QUICKSILVER / VISUAL IDENTITY</small>
          <h1 className="text-6xl lg:text-8xl tracking-tighter font-medium my-6">
            Style guide
          </h1>
          <p>
            A liquid metal Q for people building language model engines. The
            splash traces a single diagonal through the ring.
          </p>
          <a
            href={logo}
            download="quicksilver.png"
            className="inline-flex items-center gap-2 text-primary"
          >
            <Download size={17} /> Download lockup
          </a>
        </div>
        <div className="hero-mark">
          <img src={mark} alt="Liquid metal Q with a diagonal splash" />
        </div>
      </div>

      <section id="Assets">
        <div className="flex flex-wrap items-baseline justify-between">
          <h2>Brand assets</h2>
          <a className="text-primary" href="./quicksilver-assets.zip" download>
            Download all assets ↓ ZIP
          </a>
        </div>
        <div className="grid md:grid-cols-2 items-center gap-6">
          <img
            src={assets["../../marks/fusion-graph.png"]}
            className="w-72 mx-auto"
            alt="Three liquid metal streams spiraling into one core"
          />
          <div>
            <small>KGDAG / KERNEL GROUPS</small>
            <h3>Fusion Graph</h3>
            <p>
              Three streams spiral into a single luminous core. The graph
              combines reusable parts at build time. Use 02 for the mark and 03
              for motion.
            </p>
            <a
              href={assets["../../marks/fusion-graph.png"]}
              download="fusion-graph.png"
              className="text-primary"
            >
              Download transparent symbol ↓
            </a>
          </div>
        </div>
        <p>
          Choose “on-light” or “on-dark” for transparent lettering matched to
          your background. The ZIP also includes the design archive and both
          intros.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(assets).map(([path, url]) => {
            const name = path.split("/").pop()!;
            return (
              <a
                key={name}
                download={name}
                href={url}
                className="border p-3 text-sm break-all"
              >
                <img
                  loading="lazy"
                  src={url}
                  alt=""
                  className={
                    "w-full aspect-square object-contain mb-3 " +
                    (name.includes("light") ? "bg-white" : "bg-card")
                  }
                />
                {name} ↓
              </a>
            );
          })}
        </div>
      </section>
      <section id="Mercury" className="grid items-center gap-6 md:grid-cols-[1fr_260px]">
        <div>
          <h2>Mercury</h2>
          <p>Mercury is the QuickSilver character who introduces the registry and narrates the short videos. Special thanks to David Dalcu for designing her.</p>
          <p>Use a transparent portrait facing the headline. Keep the eyes and silver hair clear of text, and place the reflected light behind the silhouette.</p>
        </div>
        <img src={mercury} width="260" height="260" alt="Mercury giving the peace sign" className="mx-auto" />
      </section>
      <section id="Mark">
        <h2>Mark geometry</h2>
        <Lab />
        <p>
          Keep the original splash for GitHub. Use the smoother construction
          above for motion. Leave one tube radius clear on each side. Use the
          symbol alone below 160 px and avoid detailed chrome below 32 px. Keep
          the ring circular. Use the transparent mark over Midnight so the reflection stays visible.
        </p>
      </section>
      <section id="Motion">
        <h2>Motion</h2>
        <h3>Closing card</h3>
        <div className="closing-example">
          <img src={logo} alt="QuickSilver" />
          <a href="https://qsrv.ai">qsrv.ai</a>
        </div>
        <p>
          Fade into the transparent lockup over 450 ms. Keep the wordmark and
          address still while the ripple spreads beneath the Q. Hold the
          finished card for at least 1.8 seconds. On the web, use a still
          reflection when the viewer prefers reduced motion.
        </p>
        <h3 id="Fusion">Fusion Graph</h3>
        <video
          className="border w-full"
          controls
          playsInline
          preload="none"
          poster={fusionPoster}
          src={fusionMovie}
        />
        <p>
          Mercury particles spiral inward and burst outward to form the three arms
          of the 02 mark. Use the poster for reduced motion.
        </p>
        <div className="flex flex-wrap gap-6 mb-12 text-primary">
          <a download="fusion-graph.mp4" href={fusionMovie}>
            Download MP4 · 3.7 s · 1080p / 60 fps
          </a>
          <a download="fusion-poster.png" href={fusionPoster}>
            Poster PNG
          </a>
        </div>
        <h3>Quicksilver</h3>
        <video
          className="border w-full"
          controls
          playsInline
          preload="none"
          poster={poster}
          src={movie}
        />
        <p>
          At 0.53 s the bead strikes. Two waves meet at the lower right and draw
          out the tail. The name fades in at 1.2 s. Hold the final frame for the
          cut. Use the still for reduced motion.
        </p>
        <a download="quicksilver.mp4" href={movie}>
          Download MP4 · 1080p / 30 fps
        </a>
        　
        <a download href={poster}>
          Poster PNG
        </a>
      </section>
      <section id="Tokens">
        <h2>Color & type</h2>
        <div className="grid grid-cols-2 md:grid-cols-4">
          {Object.entries(colors).map(([label, hex]) => (
            <button
              key={hex}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(hex);
                  copy(label + " copied");
                } catch {
                  copy(hex);
                }
              }}
              className="text-left border p-3"
            >
              <div className="h-24 mb-4" style={{ background: hex }} />
              {label}
              <br />
              <code>{hex}</code>
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {copied || "Select a swatch to copy its hex value."}
        </p>
        <Input
          aria-label="Type specimen"
          value={name}
          onChange={(e) => rename(e.target.value)}
        />
        {[
          [72, 500],
          [36, 500],
          [16, 400],
          [12, 600],
        ].map(([size, weight]) => (
          <div className="border-b py-4 overflow-hidden" key={size}>
            <small>
              GEIST / {size} PX / {weight}
            </small>
            <div
              style={{
                fontSize: size,
                fontWeight: weight,
                letterSpacing: size > 30 ? "-.05em" : "normal",
                overflowWrap: "anywhere",
              }}
            >
              {name}
            </div>
          </div>
        ))}
        <p>
          Use Ice for actions, Steel for secondary copy and Silver for body text
          on Midnight. Use Horizon for reflected light and Rose for the opposite rim. Space elements in 4 px increments. Use 8 px corners on
          controls and 48 px between content groups.
        </p>
      </section>
      <section id="UI">
        <h2>Interface</h2>
        <Tabs defaultValue="controls">
          <TabsList>
            <TabsTrigger value="controls">Controls</TabsTrigger>
            <TabsTrigger value="code">Usage</TabsTrigger>
          </TabsList>
          <TabsContent value="controls">
            <div className="flex flex-wrap gap-4 items-center bg-card p-6">
              <Button onClick={() => save(avatar, "avatar.png")}>
                Get avatar
              </Button>
              <Button
                variant="outline"
                onClick={() => (location.hash = "Mark")}
              >
                Open lab <ArrowUpRight />
              </Button>
              <Button disabled>Disabled</Button>
              <Badge>Stable</Badge>
            </div>
          </TabsContent>
          <TabsContent value="code">
            <pre className="overflow-auto py-6">
              {
                'import { Button } from "@/components/ui/button"\n\n<Button variant="outline">Open lab</Button>'
              }
            </pre>
          </TabsContent>
        </Tabs>
        <p>
          Use one primary action per group. Give inputs visible labels and keep
          keyboard focus visible. Pair status colors with text.
        </p>
      </section>
      <section id="Archive">
        <h2>Design archive</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {Object.entries(archive).map(([path, url]) => (
            <a key={path} href={url}>
              <img loading="lazy" src={url} alt="" className="mb-2" />
              {path.split("/").pop()?.replace(".png", "").replace("-", " / ")}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
