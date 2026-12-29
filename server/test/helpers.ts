/** Tests delete data, so they only run against a database whose name ends in _test. */
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("Set TEST_DATABASE_URL to run the server tests");
  if (!new URL(url).pathname.endsWith("_test")) {
    throw new Error("TEST_DATABASE_URL must point to a database whose name ends in _test");
  }
  return url;
}
