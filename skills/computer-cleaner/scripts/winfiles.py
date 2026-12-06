"""No-replace, same-volume moves and guarded purge on Windows, by open handle."""
import ctypes as c
from contextlib import ExitStack, contextmanager
from ctypes import wintypes as w
from pathlib import Path
import os
import stat

from inventory import guarded, identity, linked


@contextmanager
def opened(path, access, share, flags):
    kernel = c.WinDLL("kernel32", use_last_error=True)
    create = kernel.CreateFileW
    create.argtypes = [w.LPCWSTR, w.DWORD, w.DWORD, c.c_void_p, w.DWORD, w.DWORD, w.HANDLE]
    create.restype = w.HANDLE
    handle = create(str(path), access, share, None, 3, flags, None)
    if handle == w.HANDLE(-1).value:
        raise c.WinError(c.get_last_error())
    try:
        yield handle
    finally:
        kernel.CloseHandle(w.HANDLE(handle))


def set_info(handle, kind, buf):
    fn = c.WinDLL("kernel32", use_last_error=True).SetFileInformationByHandle
    fn.argtypes = [w.HANDLE, c.c_int, c.c_void_p, w.DWORD]
    if not fn(handle, kind, c.byref(buf), c.sizeof(buf)):
        raise c.WinError(c.get_last_error())


def change(source, destination, expected):
    if os.name != "nt":
        raise ValueError("文件变更仅支持 Windows")
    with ExitStack() as locks:
        parents = set(source.parents)
        if destination is not None:
            parents.update(destination.parents)
        for directory in sorted(parents, key=lambda p: (len(p.parts), str(p))):
            if directory == Path(directory.anchor):
                continue
            # FILE_LIST_DIRECTORY participates in file sharing checks. A
            # metadata-only handle would not pin the name against rename.
            locks.enter_context(opened(directory, 1, 3, 0x02200000))
            guarded(directory)
        # Exclude other writers and renames while validating the source and acting on it.
        handle = locks.enter_context(opened(source, 0x10080, 1, 0x00200000))
        s = source.lstat()
        if linked(s) or not stat.S_ISREG(s.st_mode) or s.st_nlink != 1 or identity(s) != expected:
            raise ValueError("文件身份或状态已改变")
        if destination is None:
            set_info(handle, 4, c.c_ubyte(1))  # FileDispositionInfo
            return
        if destination.exists() or destination.is_symlink():
            raise ValueError("目标已存在，保留两边文件")
        # FileRenameInfo uses an absolute UTF-16 name and ReplaceIfExists=FALSE.
        name = str(destination).encode("utf-16-le")
        class Rename(c.Structure):
            _fields_ = [("replace", w.BOOLEAN), ("root", w.HANDLE), ("length", w.DWORD),
                        ("name", c.c_ubyte * len(name))]
        buf = Rename()
        buf.length = len(name)
        buf.name[:] = name
        set_info(handle, 3, buf)

