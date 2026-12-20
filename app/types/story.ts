import type en from '../../i18n/messages/en.json';

type EnStory = typeof en.Story;

/**
 * The shape actually passed to the six chapter blocks. It excludes
 * `stage` (section chrome, read directly by CreativityStage /
 * LandingStage via useTranslations) and any template strings that
 * require interpolation.
 */
export type StoryDict = {
  a11y: EnStory['a11y'];
  reveal: EnStory['reveal'];
  rotate: EnStory['rotate'];
  draw: EnStory['draw'];
  type: EnStory['type'];
  driftA: EnStory['driftA'];
  driftB: EnStory['driftB'];
};