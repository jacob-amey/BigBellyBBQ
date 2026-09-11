<?php
declare(strict_types=1);
require __DIR__ . '/../server/booking.php';
$types = ['Wedding', 'Corporate / Office Event'];
$valid = ['name'=>'Test Guest','email'=>'guest@example.com','phone'=>'(716) 555-0100','event_type'=>'Wedding','event_date'=>'2030-05-05','message'=>'Testing a catered event for 50 guests.'];
$count = 0;
function check(bool $condition, string $message): void { global $count; $count++; if (!$condition) { throw new RuntimeException($message); } }
check(validateInquiry($valid, $types, '2030-01-01')['errors'] === [], 'valid inquiry');
foreach (['name','email','phone','event_type','event_date','message'] as $field) {
    foreach ([[], ['nested'=>'value'], null, false, ''] as $value) {
        $input = array_replace($valid, [$field=>$value]);
        check(isset(validateInquiry($input,$types,'2030-01-01')['errors'][$field]), 'malformed ' . $field);
    }
}
foreach ([['name','A'],['email',"x@example.com\r\nBcc: other@example.com"],['phone',str_repeat('1',16)],['event_type','Fake'],['event_date',"2030-01-01\0"],['event_date','2030-02-30'],['event_date','2029-12-31'],['message',str_repeat('x',2001)],['message','www.a www.b www.c www.d www.e']] as [$field,$value]) {
 check(isset(validateInquiry(array_replace($valid,[$field=>$value]),$types,'2030-01-01')['errors'][$field]),'invalid '.$field);
}
check(validateInquiry(array_replace($valid,['name'=>'José Guest']),$types,'2030-01-01')['errors']===[],'UTF-8 name');
$dir = sys_get_temp_dir() . '/bbq-rate-test-' . bin2hex(random_bytes(6));
try {
 for($i=0;$i<5;$i++)check(allowInquiry('127.0.0.1',$dir,10000),'allowed attempt');
 check(!allowInquiry('127.0.0.1',$dir,10001),'sixth blocked');
 check(allowInquiry('127.0.0.2',$dir,10001),'different IP');
 check(allowInquiry('127.0.0.1',$dir,10900),'window resets');
} finally {foreach(glob($dir.'/*') as $file)unlink($file);rmdir($dir);}
echo "PHP: {$count} validation and rate-limit assertions passed.\n";
