// Changes an operator reviews before applying them: a replication policy,
// a Ceph config, a bucket policy.

export const POLICY_BEFORE = `apiVersion: chorus.clyso.com/v1
kind: ReplicationPolicy
metadata:
  name: photos-frankfurt-to-stockholm
spec:
  mode: async
  workers: 8
  buckets:
    - photos-frankfurt/*
  schedule: "*/15 * * * *"
`;

export const POLICY_AFTER = `apiVersion: chorus.clyso.com/v1
kind: ReplicationPolicy
metadata:
  name: photos-frankfurt-to-stockholm
spec:
  mode: sync
  workers: 16
  buckets:
    - photos-frankfurt/*
    - db-snapshots/*
  schedule: "*/15 * * * *"
`;

export const CEPH_BEFORE = `[global]
fsid = 5c1f3e2a-8d47-4b8e-9a51-0f6d2c7e9b13
mon_host = 10.20.0.11,10.20.0.12,10.20.0.13
public_network = 10.20.0.0/24
cluster_network = 10.30.0.0/24
auth_cluster_required = cephx
auth_service_required = cephx
auth_client_required = cephx

[osd]
osd_memory_target = 4294967296
osd_max_backfills = 1
osd_recovery_max_active = 3
osd_recovery_sleep_hdd = 0.1
bluestore_cache_autotune = true

[mon]
mon_allow_pool_delete = false
mon_osd_down_out_interval = 600
mon_max_pg_per_osd = 250
mon_warn_on_insecure_global_id_reclaim = true

[client.rgw.frankfurt]
rgw_frontends = beast port=8080
rgw_thread_pool_size = 512
rgw_max_chunk_size = 4194304
`;

export const CEPH_AFTER = `[global]
fsid = 5c1f3e2a-8d47-4b8e-9a51-0f6d2c7e9b13
mon_host = 10.20.0.11,10.20.0.12,10.20.0.13
public_network = 10.20.0.0/24
cluster_network = 10.30.0.0/24
auth_cluster_required = cephx
auth_service_required = cephx
auth_client_required = cephx

[osd]
osd_memory_target = 8589934592
osd_max_backfills = 1
osd_recovery_max_active = 3
osd_recovery_sleep_hdd = 0.1
bluestore_cache_autotune = true

[mon]
mon_allow_pool_delete = false
mon_osd_down_out_interval = 600
mon_max_pg_per_osd = 250
mon_warn_on_insecure_global_id_reclaim = true

[client.rgw.frankfurt]
rgw_frontends = beast port=8080 ssl_port=8443
rgw_thread_pool_size = 512
rgw_max_chunk_size = 4194304
`;

export const BUCKET_POLICY_BEFORE = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadOnlyForAnalytics",
      "Effect": "Allow",
      "Principal": { "AWS": ["arn:aws:iam:::user/anna.berg"] },
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::backups-vienna/*"]
    }
  ]
}`;

export const BUCKET_POLICY_AFTER = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadOnlyForAnalytics",
      "Effect": "Allow",
      "Principal": { "AWS": ["arn:aws:iam:::user/anna.berg", "arn:aws:iam:::user/jonas.weber"] },
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::backups-vienna/*"]
    }
  ]
}`;
