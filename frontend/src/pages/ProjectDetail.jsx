import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { Box, Typography, Chip, Stack, CircularProgress, Alert, Breadcrumbs, Button } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { getProject } from "../services/publicProjectService";

const NAVY     = "#0B1F3A";
const GREEN    = "#16A34A";
const GOLD     = "#D4A017";
const PAPER    = "#F6F8FB";
const HAIRLINE = "#E2E8F0";
const MUTED    = "#64748B";

const FONT_DISPLAY = `"Fraunces", serif`;
const FONT_MONO    = `"IBM Plex Mono", monospace`;

function useGoogleFonts() {
  useEffect(() => {
    const id = "projects-page-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=IBM+Plex+Mono:wght@500&display=swap";
    document.head.appendChild(link);
  }, []);
}

// Optional fields: shown only when your Project model has them and they are filled in.
const formatDate = (d) => {
  if (!d) return "";
  const x = new Date(d);
  return Number.isNaN(x.getTime()) ? "" : x.toLocaleDateString("en-NG", { year: "numeric", month: "long" });
};

const looksLikeHtml = (s = "") => /<\/?[a-z][\s\S]*>/i.test(s);

const asList = (v) => {
  if (Array.isArray(v)) return v.filter(Boolean);
  if (typeof v === "string" && v.trim().startsWith("[")) {
    try { const a = JSON.parse(v); return Array.isArray(a) ? a.filter(Boolean) : []; } catch { return []; }
  }
  return [];
};

export default function ProjectDetail() {
  useGoogleFonts();
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    setProject(null);
    window.scrollTo?.(0, 0);

    getProject(slug)
      .then((data) => { if (alive) setProject(data); })
      .catch((e) => {
        if (!alive) return;
        setError(
          e?.response?.status === 404
            ? "We couldn't find that project. It may have been unpublished."
            : "We couldn't load this project right now. Please try again shortly."
        );
      })
      .finally(() => { if (alive) setLoading(false); });

    return () => { alive = false; };
  }, [slug]);

  const gallery = asList(project?.gallery || project?.images);
  const body = project?.content || project?.details || project?.body || "";
  const when = formatDate(project?.startDate) || formatDate(project?.date);

  const facts = project
    ? [
        project.category && { label: "Category", value: project.category },
        project.partnerName && { label: "Partner", value: project.partnerName },
        project.location && { label: "Location", value: project.location },
        when && { label: "Date", value: when },
      ].filter(Boolean)
    : [];

  return (
    <Box sx={{ bgcolor: PAPER, minHeight: "100vh" }}>
      <Box
        sx={{
          background: `linear-gradient(160deg, ${NAVY} 0%, #123059 55%, ${NAVY} 100%)`,
          color: "#fff",
          px: { xs: 3, md: 8 },
          pt: { xs: 8, md: 11 },
          pb: { xs: 6, md: 8 },
        }}
      >
        <Breadcrumbs
          separator={<ChevronRightRoundedIcon sx={{ fontSize: 16, color: "rgba(255,255,255,0.4)" }} />}
          sx={{ mb: 3, "& a, & p": { color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: 600 } }}
        >
          <RouterLink to="/" style={{ color: "inherit", textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
            <HomeRoundedIcon sx={{ fontSize: 15 }} /> Home
          </RouterLink>
          <RouterLink to="/ngo" style={{ color: "inherit", textDecoration: "none" }}>Projects &amp; Initiatives</RouterLink>
          <Typography sx={{ color: "#fff" }} noWrap>{project?.title || "Project"}</Typography>
        </Breadcrumbs>

        {project && (
          <>
            <Typography sx={{
              fontFamily: FONT_MONO, fontSize: 12, letterSpacing: 2.4, textTransform: "uppercase",
              color: GOLD, mb: 1.5, fontWeight: 500,
            }}>
              {project.category || "Project"}
            </Typography>
            <Typography sx={{
              fontFamily: FONT_DISPLAY, fontWeight: 500, lineHeight: 1.1, maxWidth: 900,
              fontSize: { xs: "2rem", sm: "2.8rem", md: "3.6rem" },
            }}>
              {project.title}
            </Typography>
            {project.partnerName && (
              <Typography sx={{ mt: 2, fontFamily: FONT_MONO, fontSize: 13, color: "rgba(255,255,255,0.75)", display: "flex", alignItems: "center", gap: 1 }}>
                <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: GREEN, display: "inline-block" }} />
                In partnership with {project.partnerName}
              </Typography>
            )}
          </>
        )}
      </Box>

      <Box sx={{ px: { xs: 3, md: 8 }, py: { xs: 5, md: 8 } }}>
        <Box sx={{ maxWidth: 960, mx: "auto" }}>
          <Button
            component={RouterLink}
            to="/ngo"
            startIcon={<ArrowBackRoundedIcon />}
            sx={{ textTransform: "none", fontWeight: 700, color: NAVY, mb: 3, ml: -1 }}
          >
            All projects
          </Button>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
              <CircularProgress sx={{ color: GREEN }} />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ maxWidth: 520 }}>{error}</Alert>
          ) : project ? (
            <>
              {project.imageUrl && (
                <Box
                  component="img"
                  src={project.imageUrl}
                  alt={project.title}
                  sx={{
                    width: "100%", maxHeight: 460, objectFit: "cover", borderRadius: 4,
                    border: `1px solid ${HAIRLINE}`, display: "block", mb: 4,
                  }}
                />
              )}

              {facts.length > 0 && (
                <Stack direction="row" flexWrap="wrap" sx={{ gap: 1.25, mb: 4 }}>
                  {facts.map((f) => (
                    <Chip
                      key={f.label}
                      label={`${f.label}: ${f.value}`}
                      sx={{ fontFamily: FONT_MONO, fontSize: 12, bgcolor: "#fff", border: `1px solid ${HAIRLINE}`, color: NAVY }}
                    />
                  ))}
                </Stack>
              )}

              {project.description && (
                looksLikeHtml(project.description) ? (
                  <Box
                    className="rich-content"
                    dangerouslySetInnerHTML={{ __html: project.description }}
                    sx={{
                      fontSize: { xs: 16, md: 18 },
                      color: NAVY,
                      lineHeight: 1.85,
                      mb: body ? 3 : 0,
                      overflowWrap: "anywhere",

                      "& p": { m: 0, mb: 2 },
                      "& h1, & h2, & h3": { fontFamily: FONT_DISPLAY, fontWeight: 500, lineHeight: 1.2, mt: 4, mb: 1.5 },
                      "& h1": { fontSize: "2rem" },
                      "& h2": { fontSize: "1.6rem" },
                      "& h3": { fontSize: "1.3rem" },
                      "& ul, & ol": { pl: 3, mb: 2 },
                      "& li": { mb: 0.5 },
                      "& a": { color: GREEN, fontWeight: 600 },
                      "& mark": { bgcolor: "#FEF08A", px: 0.25, borderRadius: 0.5 },
                      "& blockquote": { m: 0, mb: 2, pl: 2.5, borderLeft: `4px solid ${GOLD}`, color: MUTED },
                      "& pre": { bgcolor: "#0F172A", color: "#E2E8F0", p: 2, borderRadius: 2, overflowX: "auto", fontSize: 14, mb: 2 },
                      "& code": { fontFamily: FONT_MONO, fontSize: "0.9em" },
                      "& img": { maxWidth: "100%", height: "auto", display: "block", borderRadius: 3, border: `1px solid ${HAIRLINE}`, my: 3 },
                      "& div[data-youtube-video]": { my: 3 },
                      "& iframe": { width: "100%", aspectRatio: "16 / 9", height: "auto", border: 0, borderRadius: 3 },
                      "& table": { borderCollapse: "collapse", width: "100%", mb: 3, display: "block", overflowX: "auto" },
                      "& th, & td": { border: `1px solid ${HAIRLINE}`, p: 1.25, textAlign: "left", verticalAlign: "top" },
                      "& th": { bgcolor: "#fff", fontWeight: 700 },
                    }}
                  />
                ) : (
                  <Typography sx={{ fontSize: { xs: 16, md: 18 }, color: NAVY, lineHeight: 1.85, whiteSpace: "pre-wrap", mb: body ? 3 : 0 }}>
                    {project.description}
                  </Typography>
                )
              )}

              {body && body !== project.description && (
                <Typography sx={{ fontSize: 15.5, color: MUTED, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
                  {body}
                </Typography>
              )}

              {gallery.length > 0 && (
                <Box sx={{ mt: 5, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" } }}>
                  {gallery.map((src, i) => (
                    <Box
                      key={i}
                      component="img"
                      src={typeof src === "string" ? src : src.url}
                      alt={`${project.title} ${i + 1}`}
                      loading="lazy"
                      sx={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 3, border: `1px solid ${HAIRLINE}` }}
                    />
                  ))}
                </Box>
              )}

              {project.href && (
                <Button
                  component="a"
                  href={project.href}
                  target={project.external ? "_blank" : undefined}
                  rel={project.external ? "noopener noreferrer" : undefined}
                  variant="contained"
                  disableElevation
                  endIcon={<ArrowOutwardRoundedIcon />}
                  sx={{ mt: 5, textTransform: "none", fontWeight: 800, borderRadius: 3, bgcolor: GREEN, px: 3, py: 1.25, "&:hover": { bgcolor: "#128a3e" } }}
                >
                  Visit project website
                </Button>
              )}
            </>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
}
