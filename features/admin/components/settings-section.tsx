import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { APP_CONFIG } from "@/config/app-config";
import countries from "@/data/countries.json";
import { useImageUpload } from "@/hooks/use-image-upload";
import { parseCoordinates } from "@/lib/coordinates";
import { FileText, Save, Upload } from "lucide-react";
import Image from "next/image";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { toast } from "sonner";
import { SETTINGS_KEYS } from "../constants";

/** Maximum resume upload size in bytes (5MB). */
const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;

export default function SettingsSection() {
  const profileImageUpload = useImageUpload();
  const [residence, setResidence] = useState("Myanmar");
  const [residenceLat, setResidenceLat] = useState("");
  const [residenceLng, setResidenceLng] = useState("");
  const [available, setAvailable] = useState(true);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [githubUrl, setGithubUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [intro, setIntro] = useState("");
  const [roles, setRoles] = useState("");

  const saveSetting = async (key: string, value: string) => {
    const res = await fetch(`/api/${APP_CONFIG.ROUTE.SETTINGS}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    return res.json();
  };

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch(`/api/${APP_CONFIG.ROUTE.SETTINGS}`);
        const data = await response.json();

        if (data.success && data.data) {
          profileImageUpload.onSelectFile(null);
          if (data.data.profileImage) {
            profileImageUpload.onSelectFile(null);
          }
          setResumeUrl(data.data.resume || null);
          setResidence(data.data.residence || "Myanmar");
          setResidenceLat(data.data.residenceLat || "");
          setResidenceLng(data.data.residenceLng || "");
          setAvailable(
            data.data.available === "true" || data.data.available === true,
          );
          setGithubUrl(data.data.githubUrl || "");
          setFacebookUrl(data.data.facebookUrl || "");
          setLinkedinUrl(data.data.linkedinUrl || "");
          setAboutMe(data.data.aboutMe || "");
          setIntro(data.data.intro || "");
          setRoles(data.data.roles || "");
        }
      } catch (error) {
        console.error("Failed to load settings:", error);
      } finally {
        setImageLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSaveProfileImage = async () => {
    const url = await profileImageUpload.upload();
    if (!url) {
      toast.error("Please select an image first");
      return;
    }

    setIsUploading(true);
    try {
      const saveData = await saveSetting(SETTINGS_KEYS.PROFILE_IMAGE, url);
      if (saveData.success) {
        toast.success("Profile picture saved successfully!");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to save profile picture";
      toast.error(errorMessage);
      console.error("Profile upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF file");
      return;
    }

    if (file.size > MAX_RESUME_SIZE_BYTES) {
      toast.error("Resume must be smaller than 5MB");
      return;
    }

    setResumeFile(file);
    toast.success("Resume selected");
  };

  const handleSaveResume = async () => {
    if (!resumeFile) {
      toast.error("Please select a PDF file first");
      return;
    }

    setIsUploading(true);
    try {
      // Upload to Cloudinary
      const formData = new FormData();
      formData.append("file", resumeFile);
      formData.append("type", "pdf");

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadData.success) {
        throw new Error("Upload failed");
      }

      // Save URL to database
      const saveData = await saveSetting(SETTINGS_KEYS.RESUME, uploadData.url);
      if (saveData.success) {
        setResumeUrl(uploadData.url);
        setResumeFile(null);
        toast.success("Resume uploaded successfully!");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to upload resume";
      toast.error(errorMessage);
      console.error("Resume upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveResidence = async () => {
    const lat = residenceLat.trim();
    const lng = residenceLng.trim();

    // Both or neither: a lone value would be ignored by the homepage.
    if (Boolean(lat) !== Boolean(lng)) {
      toast.error("Enter both latitude and longitude, or leave both empty");
      return;
    }
    if (lat && !parseCoordinates(lat, lng)) {
      toast.error(
        "Latitude must be between -90 and 90, longitude between -180 and 180",
      );
      return;
    }

    setIsSaving(true);
    try {
      const results = await Promise.all([
        saveSetting(SETTINGS_KEYS.RESIDENCE, residence),
        saveSetting(SETTINGS_KEYS.RESIDENCE_LAT, lat),
        saveSetting(SETTINGS_KEYS.RESIDENCE_LNG, lng),
      ]);
      if (results.every((result) => result.success)) {
        toast.success("Residence updated successfully!");
      } else {
        throw new Error("Failed to save");
      }
    } catch {
      toast.error("Failed to update residence");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvailableToggle = async (checked: boolean) => {
    setAvailable(checked);
    try {
      const data = await saveSetting(SETTINGS_KEYS.AVAILABLE, String(checked));
      if (data.success) {
        toast.success(
          `Availability status ${checked ? "enabled" : "disabled"}!`,
        );
      } else {
        throw new Error("Failed to save");
      }
    } catch {
      toast.error("Failed to update availability");
      setAvailable(!checked); // Revert on error
    }
  };

  const handleSaveSocialLinks = async () => {
    setIsSaving(true);
    try {
      const results = await Promise.all([
        saveSetting(SETTINGS_KEYS.GITHUB_URL, githubUrl),
        saveSetting(SETTINGS_KEYS.FACEBOOK_URL, facebookUrl),
        saveSetting(SETTINGS_KEYS.LINKEDIN_URL, linkedinUrl),
      ]);
      const allSuccess = results.every((data) => data.success);

      if (allSuccess) {
        toast.success("Social links updated successfully!");
      } else {
        throw new Error("Failed to save");
      }
    } catch {
      toast.error("Failed to update social links");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAboutIntro = async () => {
    setIsSaving(true);
    try {
      const results = await Promise.all([
        saveSetting(SETTINGS_KEYS.ABOUT_ME, aboutMe),
        saveSetting(SETTINGS_KEYS.INTRO, intro),
      ]);
      const allSuccess = results.every((data) => data.success);

      if (allSuccess) {
        toast.success("About & Intro updated successfully!");
      } else {
        throw new Error("Failed to save");
      }
    } catch {
      toast.error("Failed to update About & Intro");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Picture */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Profile Picture
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-6">
            {imageLoading ? (
              <div className="w-48 h-48 rounded-full border-4 border-primary/20 shadow-lg bg-muted animate-pulse" />
            ) : (
              profileImageUpload.preview && (
                <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-primary/20 shadow-lg relative">
                  <Image
                    src={profileImageUpload.preview}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )
            )}

            <div className="w-full max-w-md flex justify-center items-center">
              <Label htmlFor="profile-image" className="cursor-pointer">
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 hover:border-primary/50 transition-all">
                  <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG up to 10MB
                  </p>
                </div>
                <Input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    profileImageUpload.onSelectFile(e.target.files?.[0] ?? null)
                  }
                />
              </Label>
            </div>

            <Button
              className="w-full max-w-md"
              size="lg"
              disabled={
                !profileImageUpload.preview || profileImageUpload.isUploading
              }
              onClick={handleSaveProfileImage}
            >
              <Save className="h-4 w-4" />
              {profileImageUpload.isUploading ? (
                <>Uploading...</>
              ) : (
                "Save Profile Picture"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Available for Work */}
      <Card>
        <CardContent className="space-y-4">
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
              onCheckedChange={handleAvailableToggle}
            />
          </div>
        </CardContent>
      </Card>

      {/* Residence */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Residence</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Input
              list="countries-list"
              value={residence}
              onChange={(e) => setResidence(e.target.value)}
              placeholder="Select or type your country..."
              className="h-11 capitalize"
            />
            <datalist id="countries-list">
              {countries.map((country) => (
                <option key={country.code} value={country.name} />
              ))}
            </datalist>
          </div>
          <div className="space-y-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="residence-lat">Latitude (optional)</Label>
                <Input
                  id="residence-lat"
                  inputMode="decimal"
                  value={residenceLat}
                  onChange={(e) => setResidenceLat(e.target.value)}
                  placeholder="15.87"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="residence-lng">Longitude (optional)</Label>
                <Input
                  id="residence-lng"
                  inputMode="decimal"
                  value={residenceLng}
                  onChange={(e) => setResidenceLng(e.target.value)}
                  placeholder="100.99"
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Pins the homepage map at these coordinates. Leave both empty to
              look the residence up automatically.
            </p>
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={handleSaveResidence}
            disabled={isSaving}
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Updating..." : "Update Residence"}
          </Button>
        </CardContent>
      </Card>

      {/* Resume Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Resume / CV</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {resumeUrl && (
            <div className="flex items-center py-4">
              {/* <p className="text-sm text-muted-foreground">Current Resume:</p> */}
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border hover:border-primary"
              >
                <NextLink
                  href="/api/resume"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  View Resume
                </NextLink>
              </Button>
            </div>
          )}
          <div className="space-y-2 flex items-center justify-center">
            <Label htmlFor="resume-upload" className="cursor-pointer">
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 hover:border-primary/50 transition-all">
                <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm font-medium">
                  {resumeFile ? resumeFile.name : "Click to upload resume"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PDF up to 5MB
                </p>
              </div>
              <Input
                id="resume-upload"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleResumeUpload}
              />
            </Label>
          </div>
          <Button
            className="w-full"
            size="lg"
            disabled={!resumeFile || isUploading}
            onClick={handleSaveResume}
          >
            <Save className="h-4 w-4" />
            {isUploading ? "Uploading..." : "Upload Resume"}
          </Button>
        </CardContent>
      </Card>

      {/* About Me & Intro */}
      <Card>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="intro" className="text-lg">
              Introduction
            </Label>
            <p className="text-xs text-muted-foreground">
              Supports Markdown formatting (e.g., **bold**, *italic*, [links](),
              lists)
            </p>
            <Textarea
              id="intro"
              value={intro}
              onChange={(e) => setIntro(e.target.value)}
              placeholder="Write a brief introduction about yourself...&#10;&#10;Example:&#10;Hi! I'm a **Full Stack Developer** with expertise in *React* and *Node.js*."
              rows={6}
              className="resize-y text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="aboutMe" className="text-lg">
              About Me
            </Label>
            <p className="text-xs text-muted-foreground">
              Supports Markdown formatting (e.g., **bold**, *italic*, [links](),
              lists)
            </p>
            <Textarea
              id="aboutMe"
              value={aboutMe}
              onChange={(e) => setAboutMe(e.target.value)}
              placeholder="Write detailed information about yourself...&#10;&#10;Example:&#10;## Background&#10;I have **5 years** of experience in web development.&#10;&#10;## Skills&#10;- React & Next.js&#10;- Node.js & Express&#10;- Database Design"
              rows={12}
              className="resize-y  text-sm"
            />
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={handleSaveAboutIntro}
            disabled={isSaving}
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Updating..." : "Update About & Intro"}
          </Button>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Social Links
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="github" className="flex items-center gap-2">
              <FaGithub className="h-4 w-4" />
              GitHub URL
            </Label>
            <Input
              id="github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="linkedin" className="flex items-center gap-2">
              <FaLinkedin className="h-4 w-4" />
              LinkedIn URL
            </Label>
            <Input
              id="linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="h-11"
            />
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={handleSaveSocialLinks}
            disabled={isSaving}
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Updating..." : "Update Social Links"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
