create database if not exists asesmen;
use asesmen;

-- TABEL USERS

     (
    id int auto_increment primary key,
    nama varchar(100) not null,
    username varchar(50) not null unique,
    password varchar(255) not null,
    role enum('siswa', 'petugas') not null,
    kelas varchar(20)
);

-- TABEL PENGAJUAN
create TABLE if NOT EXISTS pengajuan (
    id int auto_increment primary key,
    user_id int not null UNIQUE,
    alamat varchar(255) not null,
    status_tinggal enum(
        'bersama_orang_tua',
        'wali_keluarga',
        'kos',
        'lainnya',
        'tidak_ingin_menjawab'
    ) not null,
    kondisi_hunian enum(
        'layak',
        'cukup',
        'perlu_perbaikan',
        'tidak_ingin_menjawab'
    ) not null,
    kondisi_keluarga enum(
        'tinggal_dengan_orang_tua',
        'salah_satu_orang_tua',
        'wali_keluarga',
        'lainnya',
        'tidak_ingin_menjawab'
    ) not null,
    kendala text,
    foto varchar(255),
    status enum(
        'belum_ditinjau',
        'perlu_komunikasi',
        'dirujuk_bk',
        'dalam_pendampingan',
        'selesai'
    ) not null default 'belum_ditinjau',
    pesan_siswa text,
    catatan_internal text,
    updated_at timestamp default current_timestamp
        on update current_timestamp,

    foreign key (user_id) references users(id)
);

-- TABEL AUDIT LOG
create table if NOT EXISTS audit_log(
    id int auto_increment primary key,
    user_id int not null,
    aksi enum('login', 'lihat', 'ubah', 'ekspor') not null,
    pengajuan_id int,
    waktu timestamp default current_timestamp,

    foreign key (user_id) references users(id),
    foreign key (pengajuan_id) references pengajuan(id)
);