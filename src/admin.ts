import "./admin/style.scss";
import isYoutubeURL from "../../wp-utils/v1/isYoutubeURL";
import isVimeoLink from "./utils/isVimeoLink";
// import { Chart } from "chart.js";
(function ($) {
  $(document).ready(function () {
    // The settings search of Codestar (printed by MetaboxSearch.php) goes on top of the tab list of its settings box,
    // like the search of a settings sidebar. (admin/style.scss keeps that column on screen while someone searches.)
    $(".h5vp-metabox-search").each(function (this: HTMLElement) {
      const box = document.getElementById(this.getAttribute("data-box") || "");
      const nav = box?.querySelector(".csf-nav");
      if (!nav) return;
      this.hidden = false;
      nav.insertBefore(this, nav.firstChild);
    });

    // Search box feedback (the player settings box, Quick Player and Settings all use Codestar's search). Enter must
    // not save or copy anything, a short word says how many letters are needed, and no match says so.
    const initSearchFeedback = () => {
      document.querySelectorAll<HTMLInputElement>(".csf-search input").forEach((input) => {
        const scope: ParentNode = input.closest(".postbox") || document;
        const wrapper = scope.querySelector(".csf-wrapper");
        if (!wrapper) return;
        const host = wrapper.querySelector(".csf-content") || wrapper;
        const note = document.createElement("div");
        note.className = "h5vp-search-note";
        note.hidden = true;
        note.setAttribute("role", "status");
        host.insertBefore(note, host.firstChild);

        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
          }
        });

        // A setting counts as shown when the search has not hidden it and no other choice is hiding it
        // (the sections of the other tabs are hidden by the page, so "visible on screen" is not the test).
        const isShown = (field: HTMLElement) =>
          !field.classList.contains("csf-section-description") && !field.classList.contains("csf-metabox-hide") && !field.classList.contains("csf-depend-on");
        const update = () => {
          const word = input.value.trim();
          const searching = word.length >= 4;
          // A section that still shows a setting also shows its own heading (scss), so a result says where it lives.
          const sections = Array.from(wrapper.querySelectorAll<HTMLElement>(".csf-section"));
          let total = 0;
          sections.forEach((section) => {
            const hits = Array.from(section.querySelectorAll<HTMLElement>(":scope > .csf-field")).filter(isShown).length;
            total += hits;
            section.classList.toggle("h5vp-has-hit", searching && hits > 0);
          });
          if (!word) {
            note.hidden = true;
            return;
          }
          if (!searching) {
            note.textContent = "Type at least 4 letters to search the settings.";
            note.hidden = false;
            return;
          }
          if (total) {
            note.hidden = true;
            return;
          }
          note.textContent = "No setting matches “" + word + "”. Try another word. A setting that depends on another choice (for example subtitles need a Library video) shows only when that choice is selected.";
          note.hidden = false;
        };
        // Say what the box is for, and let the word be cleared with one click.
        input.placeholder = "Search…";
        const box = input.closest(".csf-search") as HTMLElement | null;
        const clear = document.createElement("button");
        clear.type = "button";
        clear.className = "h5vp-search-clear";
        clear.setAttribute("aria-label", "Clear search");
        clear.textContent = "×";
        box?.appendChild(clear);
        const sync = () => box?.classList.toggle("has-text", input.value.length > 0);
        clear.addEventListener("click", () => {
          input.value = "";
          // Codestar listens to these two events to show every setting again.
          input.dispatchEvent(new Event("change", { bubbles: true }));
          input.dispatchEvent(new Event("keyup", { bubbles: true }));
          sync();
          setTimeout(update, 80);
          input.focus();
        });
        input.addEventListener("input", () => {
          sync();
          setTimeout(update, 80);
        });
        input.addEventListener("keyup", () => {
          sync();
          setTimeout(update, 80);
        });
      });
    };
    initSearchFeedback();

    // Settings page: opening a group closes the other open ones (accordion), so the left menu stays short.
    $(".h5vp_options .csf-nav-options > ul > li.csf-tab-item > a.csf-arrow").on("click", function (this: HTMLElement) {
      const item = $(this).parent();
      setTimeout(() => {
        if (item.hasClass("csf-tab-expanded")) {
          item.siblings(".csf-tab-expanded").removeClass("csf-tab-expanded").children("ul").slideUp(150);
        }
      }, 0);
    });
    // Handle video source change (Library, Youtube, Vimeo).
    const handleVideoSourceChange = (userInitiated = false) => {
      const $sourceField = $('[data-depend-id="h5vp_video_source"], .csf-field[data-depend-id="h5vp_video_source"]').first();
      let selectedSource = $sourceField.find(".csf--active input").val() as string;
      if (!selectedSource) {
        selectedSource = ($('input[name*="[h5vp_video_source]"]:checked').val() as string) || "";
      }
      if (!selectedSource) return;

      const $urlInput = $('input[name*="[h5vp_video_link_youtube_vimeo]"]');
      if (!$urlInput.length) return;

      const currentUrl = (($urlInput.val() as string) || "").trim();
      const $desc = $urlInput.closest(".csf-field").find(".csf-desc-text");

      const isYoutube = selectedSource === "youtube";
      const isVimeo = selectedSource === "vimeo";
      if (!isYoutube && !isVimeo) return;

      const defaultDesc = isYoutube ? "Youtube video url or ID" : "Vimeo video url or ID";

      if (!currentUrl) {
        $urlInput.removeClass("h5vp-url-mismatch");
        $desc.removeClass("h5vp-field-warning").text(defaultDesc);
        return;
      }

      const looksValid = isYoutube ? isYoutubeURL(currentUrl) : isVimeoLink(currentUrl);
      $urlInput.toggleClass("h5vp-url-mismatch", !looksValid);

      if (looksValid) {
        $desc.removeClass("h5vp-field-warning").text(defaultDesc);
      } else {
        const warning = isYoutube
          ? "This does not look like a YouTube URL or ID — double check it before saving."
          : "This does not look like a Vimeo URL or ID — double check it before saving.";
        $desc
          .addClass("h5vp-field-warning")
          .html('<span class="dashicons dashicons-warning" aria-hidden="true"></span><span></span>');
        $desc.find("span:last").text(warning);
      }
    };

    $(document).on(
      "click change",
      '[data-depend-id="h5vp_video_source"] .csf--button, input[name*="[h5vp_video_source]"]',
      function () {
        setTimeout(() => handleVideoSourceChange(true), 50);
      }
    );

    // Initial pass on load: warns about a source/link mismatch too (the stored value is never changed).
    handleVideoSourceChange(false);

    // Shortcode copier: the button, its copy icon and the list-table tooltip all show the result for a moment.
    const COPY_RESET_MS = 2000;
    const CHECK_ICON = '<path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';

    const copyToClipboard = async (text: string): Promise<boolean> => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {
        // Permission denied or not focused — fall through to the legacy path.
      }
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(temp);
      return copied;
    };

    $(document).on("click", ".h5vp_shortcode_copy_btn", async function (this: HTMLElement, e: Event) {
      e.preventDefault();

      const text = String($(this).data("clipboard-text") ?? "");
      if (!text) return;

      // List-table cell / edit-screen bar group the button with its icon; the Quick Player icon stands alone.
      const $group = $(this).closest(".h5vp_front_shortcode, .shortcode_area");
      const $scope = $group.length ? $group : $(this);
      const $btn = $scope.is("button") ? $scope : $scope.find("button.h5vp_shortcode_copy_btn");
      const $icon = $scope.is("svg") ? $scope : $scope.find("svg.h5vp_shortcode_copy_btn");
      const $tip = $scope.find(".htooltip");

      const copied = await copyToClipboard(text);
      if (!copied) {
        window.prompt("Press Ctrl+C to copy the shortcode:", text);
        return;
      }

      clearTimeout($scope.data("h5vpCopyTimer"));
      if ($scope.data("h5vpIcon") === undefined) {
        $scope.data("h5vpIcon", $icon.html());
      }

      // Keep the button from shrinking when its label switches to the shorter "Copied!".
      $btn.css("min-width", $btn.outerWidth() + "px");
      $btn.text("✓ Copied!");
      $icon.html(CHECK_ICON);
      $tip.text("Copied to clipboard!");
      $scope.addClass("h5vp-copied");

      $scope.data(
        "h5vpCopyTimer",
        setTimeout(() => {
          $scope.removeClass("h5vp-copied");
          $btn.text(String($btn.data("clipboard-text") ?? text));
          $icon.html($scope.data("h5vpIcon"));
          $tip.text("Copy To Clipboard");
        }, COPY_RESET_MS)
      );
    });

  });
})(jQuery);
