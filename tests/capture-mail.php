<?php
// Test process only. PHP's sendmail transport is intercepted here; no email leaves the machine.
$path = getenv('BBQ_TEST_MAIL_FILE');
if (!$path) { exit(1); }
file_put_contents($path, stream_get_contents(STDIN));
