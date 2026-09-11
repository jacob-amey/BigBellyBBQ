<?php
// Local development only. Keep real hosting credentials in a separate private config.
return [
    'database' => ['host'=>'127.0.0.1','port'=>3307,'name'=>'bbq_review','username'=>'bbq_review','password'=>'local-review-only'],
    'transport'=>'mail', 'recipient'=>'test@example.com', 'from_email'=>'test@example.com',
];
