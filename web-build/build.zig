const std = @import("std");

pub fn build(b: *std.Build) void {
    const zaza = b.dependency("zaza", .{ .optimize = .ReleaseFast });
    b.installDirectory(.{
        .source_dir = zaza.namedLazyPath("web"),
        .install_dir = .prefix,
        .install_subdir = "",
    });
}
