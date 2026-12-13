"use client";

import { CustomLoading } from "@/components/shared/custom-loading";
import { EmptyState } from "@/components/shared/empty-state";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { TextField } from "@/components/shared/form-field";
import { SettingsCard } from "@/components/shared/settings-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import countries from "@/data/countries.json";
import { useImageUpload } from "@/hooks/use-image-upload";
import { useSaveSettings, useSettings } from "@/hooks/use-settings";
import { apiRequest } from "@/lib/api-client";
import { parseCoordinates } from "@/lib/coordinates";
import { SETTINGS_KEYS } from "@/lib/settings-keys";
import { FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { toast } from "sonner";

type Settings = Record<string, string>;

/** Maximum resume upload size in bytes (5MB). */
const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;

export default function SettingsSection() {
  const { data: settings, isLoading, isError } = useSettings();

  if (isLoading) return <CustomLoading />;
  if (isError || !settings) {
    return <EmptyState message="Couldn't load settings." />;
  }

  // Each card keeps its own draft, seeded once from the saved values, so
  // editing one never disturbs another and a refetch never overwrites typing.
  return (
    <div className="space-y-6">
      <ProfilePictureCard savedUrl={settings[SETTINGS_KEYS.PROFILE_IMAGE]} />
      <AvailabilityCard
        initial={settings[SETTINGS_KEYS.AVAILABLE] === "true"}
      />
      <ResidenceCard settings={settings} />
      <ResumeCard hasResume={Boolean(settings[SETTINGS_KEYS.RESUME])} />
      <AboutCard settings={settings} />
      <SocialLinksCard settings={settings} />
    </div>
  );
}

function ProfilePictureCard({ savedUrl }: { savedUrl?: string }) {
  const imageUpload = useImageUpload(savedUrl);
  const save = useSaveSettings();

  const handleSave = async () => {
    try {
      const url = await imageUpload.upload();
      if (!url) return;

      await save.mutateAsync({ [SETTINGS_KEYS.PROFILE_IMAGE]: url });
      imageUpload.reset(url);
      toast.success("Profile picture saved successfully!");
    } catch {
      // The upload or the save already toasted the reason.
    }
  };

  return (
    <SettingsCard
      title="Profile Picture"
      saveLabel="Save Profile Picture"
      savingLabel="Uploading..."
      onSave={handleSave}
      isSaving={imageUpload.isUploading || save.isPending}
      saveDisabled={!imageUpload.file}
    >
      <div className="flex flex-col items-center gap-6">
        {imageUpload.preview && (
          <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-primary/20 shadow-lg relative">
            <Image
              src={imageUpload.preview}
              alt="Profile picture preview"
              fill
              sizes="192px"
              className="object-cover"
            />
          </div>
        )}
        <div className="w-full max-w-md">
          <FileDropzone
            id="profile-image"
            accept="image/*"
            prompt="Click to upload or drag and drop"
            hint="PNG, JPG up to 10MB"
            onFile={imageUpload.onSelectFile}
          />
        </div>
      </div>
    </SettingsCard>
  );
}

function AvailabilityCard({ initial }: { initial: boolean }) {
  const [available, setAvailable] = useState(initial);
  const save = useSaveSettings();

  const handleToggle = (checked: boolean) => {
    setAvailable(checked);
    save.mutate(
      { [SETTINGS_KEYS.AVAILABLE]: String(checked) },
      {
        onSuccess: () =>
          toast.success(
            `Availability status ${checked ? "enabled" : "disabled"}!`,
          ),
        onError: () => setAvailable(!checked),
      },
    );
  };

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Label
              htmlFor="available"
              className="text-base font-medium cursor-pointer"
            >
              Available for Work
            </Label>
            <p className="text-sm text-muted-foreground">
              Show availability status on your homepage
            </p>
          </div>
          <Switch
            id="available"
            checked={available}
            onCheckedChange={handleToggle}
            disabled={save.isPending}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function ResidenceCard({ settings }: { settings: Settings }) {
  const [residence, setResidence] = useState(
    settings[SETTINGS_KEYS.RESIDENCE] || "Myanmar",
  );
  const [lat, setLat] = useState(settings[SETTINGS_KEYS.RESIDENCE_LAT] ?? "");
  const [lng, setLng] = useState(settings[SETTINGS_KEYS.RESIDENCE_LNG] ?? "");
  const save = useSaveSettings();

  const handleSave = () => {
    const latitude = lat.trim();
    const longitude = lng.trim();

    // Both or neither: a lone value would be ignored by the homepage.
    if (Boolean(latitude) !== Boolean(longitude)) {
      toast.error("Enter both latitude and longitude, or leave both empty");
      return;
    }
    if (latitude && !parseCoordinates(latitude, longitude)) {
      toast.error(
        "Latitude must be between -90 and 90, longitude between -180 and 180",
      );
      return;
    }

    save.mutate(
      {
        [SETTINGS_KEYS.RESIDENCE]: residence,
        [SETTINGS_KEYS.RESIDENCE_LAT]: latitude,
        [SETTINGS_KEYS.RESIDENCE_LNG]: longitude,
      },
      { onSuccess: () => toast.success("Residence updated successfully!") },
    );
  };

  return (
    <SettingsCard
      title="Residence"
      saveLabel="Update Residence"
      onSave={handleSave}
      isSaving={save.isPending}
    >
      <TextField
        label="Country"
        list="countries-list"
        value={residence}
        onChange={setResidence}
        placeholder="Select or type your country..."
        controlClassName="h-11 capitalize"
      />
      <datalist id="countries-list">
        {countries.map((country) => (
          <option key={country.code} value={country.name} />
        ))}
      </datalist>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Latitude (optional)"
          inputMode="decimal"
          value={lat}
          onChange={setLat}
          placeholder="15.87"
        />
        <TextField
          label="Longitude (optional)"
          inputMode="decimal"
          value={lng}
          onChange={setLng}
          placeholder="100.99"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Pins the homepage map at these coordinates. Leave both empty to look the
        residence up automatically.
      </p>
    </SettingsCard>
  );
}

function ResumeCard({ hasResume }: { hasResume: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploaded, setUploaded] = useState(hasResume);
  const [isUploading, setIsUploading] = useState(false);
  const save = useSaveSettings();

  const pickFile = (picked: File) => {
    if (picked.type !== "application/pdf") {
      toast.error("Please select a PDF file");
      return;
    }
    if (picked.size > MAX_RESUME_SIZE_BYTES) {
      toast.error("Resume must be smaller than 5MB");
      return;
    }
    setFile(picked);
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("type", "pdf");

      let url: string;
      try {
        ({ url } = await apiRequest<{ url: string }>(
          "/api/upload",
          { method: "POST", body },
          "Failed to upload resume",
        ));
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to upload resume",
        );
        return;
      }

      // A failed save is toasted by the mutation.
      await save.mutateAsync({ [SETTINGS_KEYS.RESUME]: url });
      setUploaded(true);
      setFile(null);
      toast.success("Resume uploaded successfully!");
    } catch {
      // Already toasted.
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <SettingsCard
      title="Resume / CV"
      saveLabel="Upload Resume"
      savingLabel="Uploading..."
      onSave={handleUpload}
      isSaving={isUploading}
      saveDisabled={!file}
    >
      {uploaded && (
        <div className="flex items-center py-4">
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border hover:border-primary"
          >
            <Link
              href="/api/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              View Resume
            </Link>
          </Button>
        </div>
      )}
      <div className="flex items-center justify-center">
        <FileDropzone
          id="resume-upload"
          accept=".pdf"
          prompt={file ? file.name : "Click to upload resume"}
          hint="PDF up to 5MB"
          onFile={pickFile}
        />
      </div>
    </SettingsCard>
  );
}

function AboutCard({ settings }: { settings: Settings }) {
  const [intro, setIntro] = useState(settings[SETTINGS_KEYS.INTRO] ?? "");
  const [aboutMe, setAboutMe] = useState(
    settings[SETTINGS_KEYS.ABOUT_ME] ?? "",
  );
  const [questsIntro, setQuestsIntro] = useState(
    settings[SETTINGS_KEYS.QUESTS_INTRO] ?? "",
  );
  const save = useSaveSettings();

  const handleSave = () =>
    save.mutate(
      {
        [SETTINGS_KEYS.INTRO]: intro,
        [SETTINGS_KEYS.ABOUT_ME]: aboutMe,
        [SETTINGS_KEYS.QUESTS_INTRO]: questsIntro,
      },
      {
        onSuccess: () => toast.success("About & Intro updated successfully!"),
      },
    );

  return (
    <SettingsCard
      saveLabel="Update About & Intro"
      onSave={handleSave}
      isSaving={save.isPending}
    >
      <TextField
        label="Introduction"
        hint="markdown"
        rows={6}
        value={intro}
        onChange={setIntro}
        placeholder={
          "Write a brief introduction about yourself...\n\nExample:\nHi! I'm a **Full Stack Developer** with expertise in *React* and *Node.js*."
        }
        controlClassName="resize-y text-sm"
      />
      <TextField
        label="About Me"
        hint="markdown"
        rows={12}
        value={aboutMe}
        onChange={setAboutMe}
        placeholder={
          "Write detailed information about yourself...\n\nExample:\n## Background\nI have **5 years** of experience in web development.\n\n## Skills\n- React & Next.js\n- Node.js & Express\n- Database Design"
        }
        controlClassName="resize-y text-sm"
      />
      <TextField
        label="Side Quests Intro"
        hint="markdown"
        rows={4}
        value={questsIntro}
        onChange={setQuestsIntro}
        placeholder="What side quests mean to you, shown at the top of /quests..."
        controlClassName="resize-y text-sm"
      />
    </SettingsCard>
  );
}

function SocialLinksCard({ settings }: { settings: Settings }) {
  const [githubUrl, setGithubUrl] = useState(
    settings[SETTINGS_KEYS.GITHUB_URL] ?? "",
  );
  const [linkedinUrl, setLinkedinUrl] = useState(
    settings[SETTINGS_KEYS.LINKEDIN_URL] ?? "",
  );
  const save = useSaveSettings();

  const handleSave = () =>
    save.mutate(
      {
        [SETTINGS_KEYS.GITHUB_URL]: githubUrl,
        [SETTINGS_KEYS.LINKEDIN_URL]: linkedinUrl,
      },
      {
        onSuccess: () => toast.success("Social links updated successfully!"),
      },
    );

  return (
    <SettingsCard
      title="Social Links"
      saveLabel="Update Social Links"
      onSave={handleSave}
      isSaving={save.isPending}
    >
      <TextField
        label={
          <>
            <FaGithub className="h-4 w-4" />
            GitHub URL
          </>
        }
        type="url"
        value={githubUrl}
        onChange={setGithubUrl}
        placeholder="https://github.com/username"
      />
      <TextField
        label={
          <>
            <FaLinkedin className="h-4 w-4" />
            LinkedIn URL
          </>
        }
        type="url"
        value={linkedinUrl}
        onChange={setLinkedinUrl}
        placeholder="https://linkedin.com/in/username"
      />
    </SettingsCard>
  );
}
