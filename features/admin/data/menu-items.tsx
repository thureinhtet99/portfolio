import { CustomLoading } from "@/components/shared/custom-loading";
import {
  BriefcaseBusiness,
  FileText,
  FolderGit2,
  Sparkles,
  User,
} from "lucide-react";
import dynamic from "next/dynamic";
import { BiQuestionMark } from "react-icons/bi";
import { MdOutlineTimeline } from "react-icons/md";

// Each section loads on first visit, so the login screen and the first tab
// don't download the code of the other five.
const lazySection = (load: () => Promise<{ default: React.ComponentType }>) =>
  dynamic(load, { loading: () => <CustomLoading /> });

export const adminMenuItems = [
  {
    id: "settings",
    label: "Settings",
    icon: <User className="h-4 w-4" />,
    Section: lazySection(() => import("../components/settings-section")),
  },
  {
    id: "timelines",
    label: "Timelines",
    icon: <MdOutlineTimeline className="h-4 w-4" />,
    Section: lazySection(() => import("../components/timelines-section")),
  },
  {
    id: "work-experiences",
    label: "Work experiences",
    icon: <BriefcaseBusiness className="h-4 w-4" />,
    Section: lazySection(
      () => import("../components/work-experiences-section"),
    ),
  },
  {
    id: "projects",
    label: "Projects",
    icon: <FolderGit2 className="h-4 w-4" />,
    Section: lazySection(() => import("../components/projects-section")),
  },
  {
    id: "quests",
    label: "Quests",
    icon: <BiQuestionMark className="h-4 w-4" />,
    Section: lazySection(() => import("../components/quests-section")),
  },
  {
    id: "posts",
    label: "Posts",
    icon: <FileText className="h-4 w-4" />,
    Section: lazySection(() => import("../components/posts-section")),
  },
  {
    id: "ai-chat",
    label: "Ai Chat",
    icon: <Sparkles className="h-4 w-4" />,
    Section: lazySection(() => import("../components/assistant-section")),
  },
] as const;

export type AdminTabId = (typeof adminMenuItems)[number]["id"];
