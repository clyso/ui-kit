import { CCodeBlock, CODE_LANGUAGES } from '../../src';
import CodeBlockCopyToast from './live/CodeBlockCopyToast.vue';
import codeBlockCopyToastSource from './live/CodeBlockCopyToast.vue?raw';
import type { ComponentDemo } from '../types';

const INSTALL = `curl -fsSL https://get.example.com/agent | sudo sh -s -- \\
  --cluster production \\
  --key 7b4e2f9a3c1d4e88`;

const CONFIG = `{
  "bucket": "photos",
  "replicate_to": "backup",
  "versions": true,
  "max_age_days": 30
}`;

const LIFECYCLE = `rules:
  - name: Expire old versions
    prefix: photos/
    expire_after_days: 30   # keeps a month of history
    enabled: true`;

const GATEWAY = `[client.rgw.fra-01]
rgw_frontends = beast port=8080
rgw_zone = frankfurt
rgw_zonegroup = eu
; keep the usage log for billing
rgw_enable_usage_log = true`;

const RESPONSE = `{
  "bucket": "photos",
  "owner": "anna.berg",
  "num_objects": 1204331,
  "size_actual": 412316860416,
  "placement_rule": "default-placement"
}`;

const CLIENT = `import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  endpoint: 'https://rgw.frankfurt.example.io',
  region: 'eu-central-1',
  forcePathStyle: true,
});

export async function upload(key: string, body: Blob): Promise<string> {
  const result = await s3.send(
    new PutObjectCommand({ Bucket: 'photos', Key: key, Body: body }),
  );

  return result.ETag ?? '';
}`;

const EMBED = `<iframe
  src="https://console.example.io/embed/buckets/photos/usage"
  title="Photos: storage used"
  width="640"
  height="360"
  loading="lazy"
></iframe>`;

const PYTHON = `import boto3

s3 = boto3.client(
    "s3",
    endpoint_url="https://rgw.frankfurt.example.io",
    region_name="eu-central-1",
)


def upload(key: str, path: str) -> str:
    with open(path, "rb") as body:
        result = s3.put_object(Bucket="photos", Key=key, Body=body)
    return result["ETag"]`;

const GO = `func upload(ctx context.Context, key, path string) (string, error) {
	client, err := minio.New("rgw.frankfurt.example.io", &minio.Options{
		Creds:  credentials.NewEnvAWS(),
		Secure: true,
	})
	if err != nil {
		return "", err
	}

	info, err := client.FPutObject(ctx, "photos", key, path, minio.PutObjectOptions{})
	return info.ETag, err
}`;

const SELECT = `SELECT s.key, s.size
FROM S3Object s
WHERE s.size > 1048576
LIMIT 100`;

const LISTING = `<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
  <Name>photos</Name>
  <KeyCount>1</KeyCount>
  <Contents>
    <Key>2026/12/beach.jpg</Key>
    <Size>482113</Size>
  </Contents>
</ListBucketResult>`;

const COMPONENT = `<CButton
  variant="solid"
  :loading="saving"
  @click="save()"
>
  Save changes
</CButton>`;

const KEY =
  'AKIA6ODU5DHT7EXAMPLE:wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEYwJalrXUtnFEMI';

const STATS =
  'radosgw-admin bucket stats --bucket=photos --cluster=production --format=json-pretty';

const FLAGS = `ceph osd set noout && ceph osd set norebalance && ceph orch upgrade start --ceph-version 18.2.4
ceph orch upgrade status`;

export const cCodeBlockDemo: ComponentDemo = {
  name: 'CCodeBlock',
  summary:
    'A code block shows a piece of code that the user reads or copies, such as a command to run, a configuration file or an access key. Use it for code that is shown but not edited; for code the user types or changes, use `CCodeEditor`. Pass the text in `code` and set `language` to colour it (the default, `text`, leaves it plain). `title` adds a heading above the code, and a copy button is included by default.',
  component: CCodeBlock,
  playgroundStyle: 'width: min(560px, 100%)',
  propOptions: { language: CODE_LANGUAGES },
  playgroundProps: {
    code: INSTALL,
    language: 'shell',
    title: 'Install the agent',
  },
  examples: [
    {
      title: 'A command to run',
      description:
        '`title` adds a heading strip above the code, with the copy button at its end. `language="shell"` colours the strings and the flags of the command.',
      alignTop: true,
      items: [
        {
          props: {
            code: INSTALL,
            language: 'shell',
            title: 'Install the agent',
          },
          context: { style: 'width: min(560px, 100%)' },
        },
      ],
    },
    {
      title: 'Configuration files',
      description:
        'Use `json`, `yaml` or `ini` for configuration. Without a title, the copy button floats over the top-right corner of the code. Make the block as wide as its longest line plus the button, or let it fill the whole row.',
      alignTop: true,
      items: [
        { props: { code: CONFIG, language: 'json' }, block: true },
        { props: { code: LIFECYCLE, language: 'yaml' }, block: true },
        { props: { code: GATEWAY, language: 'ini' }, block: true },
      ],
    },
    {
      title: 'Long lines on a narrow block',
      description:
        'Without a title, the lines use the full width of the block, and only the first line runs under the copy button. A long first line scrolls sideways far enough for its last characters to come out from under the button. With `wrap`, the text breaks onto new lines and flows around the button instead. Try both on a phone.',
      alignTop: true,
      items: [
        {
          props: { code: FLAGS, language: 'shell' },
          context: { style: 'width: min(360px, 100%)' },
        },
        {
          props: { code: STATS, language: 'shell', wrap: true },
          context: { style: 'width: min(360px, 100%)' },
        },
      ],
    },
    {
      title: 'Code to read, not to run',
      description:
        '`:copyable="false"` hides the copy button. Use it for code that the user only reads, such as an API response or part of a log.',
      alignTop: true,
      items: [
        {
          props: {
            code: RESPONSE,
            language: 'json',
            title: 'GET /admin/bucket?bucket=photos',
            copyable: false,
          },
          block: true,
        },
      ],
    },
    {
      title: 'TypeScript and HTML',
      description:
        'Use `language="typescript"` for a script and `language="html"` for markup to paste into a page. Here `title` shows the file name.',
      alignTop: true,
      items: [
        {
          props: { code: CLIENT, language: 'typescript', title: 'upload.ts' },
          block: true,
        },
        {
          props: { code: EMBED, language: 'html', title: 'Usage chart embed' },
          block: true,
        },
      ],
    },
    {
      title: 'Other languages',
      description:
        '`language` also covers SDK examples (`python`, `go`, `java`, `csharp`, `rust` and more), queries (`sql`), API responses (`xml`) and build or server files (`dockerfile`, `nginx`). The `language` control in the playground lists every supported language.',
      alignTop: true,
      items: [
        {
          props: { code: PYTHON, language: 'python', title: 'upload.py' },
          block: true,
        },
        {
          props: { code: GO, language: 'go', title: 'upload.go' },
          block: true,
        },
        {
          props: { code: SELECT, language: 'sql', title: 'Large objects' },
          block: true,
        },
        {
          props: { code: LISTING, language: 'xml', title: 'ListObjectsV2' },
          block: true,
        },
      ],
    },
    {
      title: 'Doing something after a copy',
      description:
        'The `copy` event fires after the code is copied to the clipboard and receives the code. Use it to show a toast with `useToast` or to log the action.',
      items: [],
      live: { component: CodeBlockCopyToast, source: codeBlockCopyToastSource },
    },
    {
      title: 'Vue markup, and a long key that wraps',
      description:
        '`language="vue"` colours a Vue template and its bindings (`:prop`, `@event`) as TypeScript. `wrap` breaks a long line instead of scrolling it. `plain` hides the coloured bar on the left, for a block inside a card or an alert.',
      alignTop: true,
      items: [
        {
          props: { code: COMPONENT, language: 'vue' },
          context: { style: 'width: min(420px, 100%)' },
        },
        {
          props: { code: KEY, title: 'Access key', wrap: true, plain: true },
          context: { style: 'width: min(420px, 100%)' },
        },
      ],
    },
  ],
};
