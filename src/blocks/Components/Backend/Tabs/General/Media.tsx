import { __ } from "@wordpress/i18n";
import { PanelBody } from "@wordpress/components";

import Notice from "./../../../../../../../bpl-tools/Components/Notice";

import BToggleControl from "../../BToggleControl";

import { InlineMediaUpload } from "../../../../../../../bpl-tools/Components/MediaControl/MediaControl";

import type { BlockAttributes } from "../../../../types";
import { videoIcon2 } from "src/icons/VideoIcon";

interface MediaProps {
  attributes: BlockAttributes;
  setAttributes: (attrs: Partial<BlockAttributes>) => void;
}

const Media = ({ attributes, setAttributes }: MediaProps) => {
  const { source, poster, provider } = attributes;
  return (
    <PanelBody title={<div className="bPlPanelBody h5vp-panel-icon">{videoIcon2({ color: "#146ef5" })} {" "}{__("Media", "html5-video-player")} </div> as unknown as string} initialOpen={false} >
      <InlineMediaUpload types={["video"]} label={provider === "self-hosted" ? __("Video Source (MP4, WebM, HLS .m3u8)", "html5-video-player") : __("Video Source", "html5-video-player")} onChange={(source: string) => setAttributes({ source })} value={source} placeholder={__("Paste Video or HLS (.m3u8) URL", "html5-video-player")} />

      <BToggleControl
        info={__("Set an image to display before the video starts playing.", "html5-video-player")}
        Component={InlineMediaUpload}
        types={["image"]}
        label={__("Video Thumbnail", "html5-video-player")}
        onChange={(poster: string) => setAttributes({ poster })}
        value={poster}
        placeholder="video Thumbnails"
        help={__("thumbnail will show on frontend", "html5-video-player")}
      />

      <Notice isIcon={true} status="premium">{__("A custom download URL is available in the Pro version", 'html5-video-player')}</Notice>

    </PanelBody>
  );
};

export default Media;
