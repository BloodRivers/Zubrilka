import { normalizeStoredTest, writtenQuestionsOf } from "../../api/backend";

export function loadTestBundle(test) {
  return normalizeStoredTest(test);
}

export function bundleFromVariant(variant, fallbackTest) {
  return loadTestBundle(variant || fallbackTest);
}

export function testHasContent(bundle) {
  return (bundle.questions?.length || 0) > 0
    || (bundle.quizlet?.length || 0) > 0
    || (bundle.match?.length || 0) > 0
    || writtenQuestionsOf(bundle.written).length > 0;
}
